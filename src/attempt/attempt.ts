import { MANNEQUIN_PARTS } from "../people/mannequin-parts";
import { POSTURES } from "../people/postures";
import { placeIn, type Pose, poseBetween, UNROTATED } from "../physics/pose";
import type { BodyPart, Person, Scenario, SceneObject } from "./scenario";
import { createSimulation, STEPS_PER_SECOND } from "./simulation";
import { wheelPart } from "./wheels";

export type Phase = "Stillness" | "Drift" | "Rush";

/** Something in the Scenario that has a pose of its own. A person is several bodies, one per mannequin part. */
export interface Body {
	readonly id: string;
	readonly parts: readonly BodyPart[];
	/** The person this body belongs to, if any. */
	readonly person?: string;
}

/** One play-through of a Scenario. Holds the rules of the game and knows nothing about graphics or input devices. */
export interface Attempt {
	readonly phase: Phase;
	/** The same bodies in the same order for the whole Attempt. */
	readonly bodies: readonly Body[];
	/** Where each body is now, in the order of `bodies`. Moves smoothly however slowly time flows. */
	poses(): readonly Pose[];
	/** Lets real time pass, with or without a Gesture in progress during it. */
	advance(realSeconds: number, gesture: boolean): void;
	/** Fingerprint of everything the physics engine knows: equal on every device after the same Attempt (ADR 0001). */
	hash(): string;
	/** Frees the memory the Attempt holds. It cannot be used afterwards. */
	destroy(): void;
}

export async function createAttempt(scenario: Scenario): Promise<Attempt> {
	const { objects, people, tuning } = scenario;
	const bodies = [...objects.map(objectBody), ...people.flatMap(mannequinBodies)];

	const simulation = await createSimulation(objects);

	const posesAt = (step: number): Pose[] => [
		...simulation.poses(),
		...people.flatMap((person) => mannequinPoses(person, step / STEPS_PER_SECOND)),
	];

	let phase: Phase = "Stillness";
	let step = 0;
	let latest = posesAt(step);
	let previous = latest;
	/** Game time not simulated yet, in steps: always less than one between calls. */
	let pending = 0;

	return {
		get phase() {
			return phase;
		},
		bodies,
		// One step behind the simulation, so that there is always a next step to move towards.
		poses: () => latest.map((pose, index) => poseBetween(previous[index] ?? pose, pose, pending)),
		advance(realSeconds, gesture) {
			if (gesture) phase = "Rush";
			else if (phase === "Rush") phase = "Drift";
			if (phase === "Stillness") return;

			const rate = phase === "Rush" ? tuning.rushRate : tuning.rushRate * tuning.driftFractionOfRush;
			pending += realSeconds * rate * STEPS_PER_SECOND;
			while (pending >= 1) {
				pending -= 1;
				step += 1;
				simulation.step();
				previous = latest;
				latest = posesAt(step);
			}
		},
		hash: () => simulation.hash(),
		destroy: () => simulation.destroy(),
	};
}

function objectBody({ id, parts, movable }: SceneObject): Body {
	const wheels = movable?.rolling?.wheels ?? [];
	return { id, parts: [...parts, ...wheels.map(wheelPart)] };
}

function mannequinBodies({ id }: Person): Body[] {
	return MANNEQUIN_PARTS.map(({ name, shape }) => ({
		id: `${id}: ${name}`,
		parts: [{ shape, material: "person", pose: { position: [0, 0, 0], rotation: UNROTATED } }],
		person: id,
	}));
}

function mannequinPoses({ pose, posture, walk }: Person, seconds: number): Pose[] {
	const ahead = walk ? Math.min(walk.speed * seconds, walk.distance) : 0;
	const feet = placeIn(pose, { position: [0, 0, ahead], rotation: UNROTATED });
	return MANNEQUIN_PARTS.map(({ name }) => placeIn(feet, POSTURES[posture][name]));
}
