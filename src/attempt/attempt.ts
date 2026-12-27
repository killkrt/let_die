import { MANNEQUIN_PARTS } from "../people/mannequin-parts";
import { type Pose, poseBetween, UNROTATED } from "../physics/pose";
import { type Aim, snapAim } from "./aims";
import type { Action, BodyPart, Person, Scenario, SceneObject, Tuning } from "./scenario";
import { createSimulation, STEPS_PER_SECOND } from "./simulation";
import { wheelPart } from "./wheels";

export type Phase = "Stillness" | "Drift" | "Rush" | "Released" | "Ended";
export type Harm = "Unharmed" | "Injured" | "Dead";
export type Outcome = "won" | "lost";

export interface PersonHarm {
	/** The person's id. */
	readonly person: string;
	readonly harm: Harm;
}

/** Something in the Scenario that has a pose of its own. A person is several bodies, one per mannequin part. */
export interface Body {
	readonly id: string;
	readonly parts: readonly BodyPart[];
	/** The person this body belongs to, if any. */
	readonly person?: string;
}

/** An Action the player performed: all it takes to do the same again. */
export interface PerformedAction {
	/** How many steps had run when it was performed. */
	readonly step: number;
	/** The id of the object that was touched. */
	readonly object: string;
	/** On the grid of aims, exactly as the simulation got it. */
	readonly aim: Aim;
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
	/** Lets the rest play out at real speed. There is no way back, and nothing to Release before Stillness is broken. */
	release(): void;
	/** The Action the player can perform by touching this object now: none if it has none, or it is used, or time does not flow or is Released. */
	actionOn(object: string): Action | undefined;
	/** Performs the Action of this object at this instant, with the nearest aim it allows. False if there is no such Action now, and then nothing happens. */
	perform(object: string, aim: Aim): boolean;
	/** The Actions performed so far, in order. */
	readonly log: readonly PerformedAction[];
	/** What has happened to each person so far, in the order of the Scenario. */
	harms(): readonly PersonHarm[];
	/** Whether the Endangered were saved. Undefined until the Attempt has ended. */
	readonly outcome: Outcome | undefined;
	/**
	 * Fingerprint of everything the physics engine knows: equal on every device after the same Attempt (ADR 0001).
	 * Not to be compared during Stillness, when the engine has not filled in all of its state yet.
	 */
	hash(): string;
	/** Frees the memory the Attempt holds. It cannot be used afterwards. */
	destroy(): void;
}

export async function createAttempt(scenario: Scenario): Promise<Attempt> {
	const { objects, people, actions, tuning } = scenario;
	const bodies = [...objects.map(objectBody), ...people.flatMap(mannequinBodies)];

	const simulation = await createSimulation(scenario);

	let phase: Phase = "Stillness";
	let latest = simulation.poses();
	let previous = latest;
	/** Game time not simulated yet, in steps: always less than one between calls. */
	let pending = 0;
	const used = new Set<Action>();
	const log: PerformedAction[] = [];

	const actionOn = (object: string): Action | undefined => {
		if (phase !== "Drift" && phase !== "Rush") return undefined;
		return actions.find((action) => action.objects.includes(object) && !used.has(action));
	};

	const harms = (): PersonHarm[] =>
		simulation.strongestImpacts().map(({ person, impact }) => ({ person, harm: harmFrom(impact, tuning) }));

	return {
		get phase() {
			return phase;
		},
		bodies,
		// One step behind the simulation, so that there is always a next step to move towards.
		poses: () => latest.map((pose, index) => poseBetween(previous[index] ?? pose, pose, pending)),
		advance(realSeconds, gesture) {
			if (phase === "Ended") return;
			if (phase !== "Released") {
				if (gesture) phase = "Rush";
				else if (phase === "Rush") phase = "Drift";
			}
			if (phase === "Stillness") return;

			pending += realSeconds * timeRate(phase, tuning) * STEPS_PER_SECOND;
			while (pending >= 1) {
				pending -= 1;
				simulation.step();
				previous = latest;
				latest = simulation.poses();
				if (simulation.isAtRest() || simulation.steps >= tuning.longestAttempt * STEPS_PER_SECOND) {
					phase = "Ended";
					// There is no next step to move towards: show where everything ended up.
					previous = latest;
					return;
				}
			}
		},
		release() {
			if (phase === "Drift" || phase === "Rush") phase = "Released";
		},
		actionOn,
		perform(object, aim) {
			const action = actionOn(object);
			const snapped = action && snapAim(action, aim);
			if (!action || !snapped) return false;
			used.add(action);
			log.push({ step: simulation.steps, object, aim: snapped });
			simulation.perform(action, snapped);
			return true;
		},
		log,
		harms,
		get outcome() {
			if (phase !== "Ended") return undefined;
			const dead = new Set(harms().filter(({ harm }) => harm === "Dead").map(({ person }) => person));
			return people.some(({ id, role }) => role === "Endangered" && dead.has(id)) ? "lost" : "won";
		},
		hash: () => simulation.hash(),
		destroy: () => simulation.destroy(),
	};
}

/** The speed of time while it flows, relative to real speed. */
function timeRate(phase: Exclude<Phase, "Stillness" | "Ended">, tuning: Tuning): number {
	switch (phase) {
		case "Drift":
			return tuning.rushRate * tuning.driftFractionOfRush;
		case "Rush":
			return tuning.rushRate;
		case "Released":
			return tuning.releasedRate;
	}
}

function harmFrom(impact: number, { injuredThreshold, deadThreshold }: Tuning): Harm {
	if (impact >= deadThreshold) return "Dead";
	return impact >= injuredThreshold ? "Injured" : "Unharmed";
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
