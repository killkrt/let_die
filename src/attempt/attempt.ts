import { MANNEQUIN_PARTS } from "../people/mannequin-parts";
import { type Pose, poseBetween, UNROTATED } from "../physics/pose";
import { type Aim, snapAim } from "./aims";
import { rate } from "./rating";
import { Recording, type Replay } from "./recording";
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

/** Everything the player did that counts, which is all it takes to reproduce an Attempt. */
export interface InputLog {
	/** In the order they were performed. */
	readonly actions: readonly PerformedAction[];
	/** How many steps had run at Release, if there was one. */
	readonly release?: number;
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
	/** What the player has done so far. */
	readonly log: InputLog;
	/** What has happened to each person so far, in the order of the Scenario. */
	harms(): readonly PersonHarm[];
	/** Whether the Endangered were saved. Undefined until the Attempt has ended. */
	readonly outcome: Outcome | undefined;
	/** The grade of a won Attempt, from 1 to 5. Undefined until it has ended, and when it is lost. */
	readonly rating: number | undefined;
	/** The whole Attempt, to look at again. Undefined until it has ended. Can still be used after `destroy`. */
	readonly replay: Replay | undefined;
	/**
	 * Fingerprint of everything the physics engine knows: equal on every device after the same Attempt (ADR 0001).
	 * Not to be compared during Stillness, when the engine has not filled in all of its state yet.
	 */
	hash(): string;
	/** Frees the memory the Attempt holds. It cannot be used afterwards. */
	destroy(): void;
}

export async function createAttempt(scenario: Scenario): Promise<Attempt> {
	return (await setUp(scenario)).attempt;
}

/** Plays a whole Attempt again from its input log alone, as fast as it can, and returns it Ended. Fails if the log does not fit the Scenario. */
export async function rerunAttempt(scenario: Scenario, { actions, release }: InputLog): Promise<Attempt> {
	const { attempt, step } = await setUp(scenario);
	// Breaks Stillness without letting any time pass.
	attempt.advance(0, true);

	let done = 0;
	for (let steps = 0; attempt.phase !== "Ended"; steps++) {
		for (let next = actions[done]; next?.step === steps; next = actions[done]) {
			if (!attempt.perform(next.object, next.aim)) break;
			done += 1;
		}
		if (steps === release) attempt.release();
		step();
	}

	if (done < actions.length || attempt.log.release !== release) {
		attempt.destroy();
		throw new Error("This input log cannot be re-run: it does not fit the Scenario");
	}
	return attempt;
}

/** An Attempt, and the way to run one step of it whatever the speed of time. */
async function setUp(scenario: Scenario): Promise<{ attempt: Attempt; step(): void }> {
	const { objects, people, actions, tuning } = scenario;
	const bodies = [...objects.map(objectBody), ...people.flatMap(mannequinBodies)];

	const simulation = await createSimulation(scenario);

	let phase: Phase = "Stillness";
	let latest = simulation.poses();
	let previous = latest;
	const mostSteps = Math.ceil(tuning.longestAttempt * STEPS_PER_SECOND);
	const recording = new Recording(latest, { stepsPerSecond: STEPS_PER_SECOND, mostSteps });
	/** Game time not simulated yet, in steps: always less than one between calls. */
	let pending = 0;
	const used = new Set<Action>();
	const performed: PerformedAction[] = [];
	let release: number | undefined;

	const actionOn = (object: string): Action | undefined => {
		if (phase !== "Drift" && phase !== "Rush") return undefined;
		return actions.find((action) => action.objects.includes(object) && !used.has(action));
	};

	const harms = (): PersonHarm[] =>
		simulation.strongestImpacts().map(({ person, impact }) => ({ person, harm: harmFrom(impact, tuning) }));

	/** How many people came to this Harm, of one role or of any. */
	const count = (harm: Harm, role?: Person["role"]): number => {
		const harmed = new Set(harms().filter((person) => person.harm === harm).map(({ person }) => person));
		return people.filter((person) => harmed.has(person.id) && (role === undefined || person.role === role)).length;
	};

	const outcome = (): Outcome | undefined => {
		if (!hasEnded()) return undefined;
		return count("Dead", "Endangered") > 0 ? "lost" : "won";
	};

	const hasEnded = () => phase === "Ended";

	const step = (): void => {
		simulation.step();
		previous = latest;
		latest = simulation.poses();
		recording.add(latest);
		if (simulation.isAtRest() || simulation.steps >= mostSteps) {
			phase = "Ended";
			// There is no next step to move towards: show where everything ended up.
			previous = latest;
		}
	};

	const attempt: Attempt = {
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
			while (pending >= 1 && !hasEnded()) {
				pending -= 1;
				step();
			}
		},
		release() {
			if (phase !== "Drift" && phase !== "Rush") return;
			phase = "Released";
			release = simulation.steps;
		},
		actionOn,
		perform(object, aim) {
			const action = actionOn(object);
			const snapped = action && snapAim(action, aim);
			if (!action || !snapped) return false;
			used.add(action);
			performed.push({ step: simulation.steps, object, aim: snapped });
			simulation.perform(action, snapped);
			return true;
		},
		get log() {
			return { actions: [...performed], release };
		},
		harms,
		get outcome() {
			return outcome();
		},
		get rating() {
			if (outcome() !== "won") return undefined;
			const tally = { injured: count("Injured"), deadBystanders: count("Dead", "Bystander"), actions: performed.length };
			return rate(tally, tuning);
		},
		get replay() {
			return hasEnded() ? recording.replay : undefined;
		},
		hash: () => simulation.hash(),
		destroy: () => simulation.destroy(),
	};
	return { attempt, step };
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
