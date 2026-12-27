import { onTestFinished } from "vitest";
import { crossroads } from "../scenarios/crossroads";
import { type Pose, UNROTATED } from "../physics/pose";
import { box, type Vector } from "../physics/shapes";
import { type Attempt, createAttempt, type InputLog, rerunAttempt } from "./attempt";
import type { Scenario } from "./scenario";

// How the tests set up and play an Attempt, and read what a player could see of it.

export const BARRIER = "roadworks barrier";
export const TRUCK_HALF_WIDTH = 1.25;

/** Creates an Attempt and frees it when the test is over. */
export async function start(scenario: Scenario): Promise<Attempt> {
	return untilTestEnds(await createAttempt(scenario));
}

/** Re-runs an Attempt at the crossroads from its log, and frees it when the test is over. */
export async function rerun(log: InputLog): Promise<Attempt> {
	return untilTestEnds(await rerunAttempt(crossroads, log));
}

/** Frees an Attempt when the test is over. */
function untilTestEnds(attempt: Attempt): Attempt {
	onTestFinished(() => attempt.destroy());
	return attempt;
}

/** Lets real time pass as the shell does, 60 frames a second. */
export function playFor(attempt: Attempt, realSeconds: number, gesture: boolean): void {
	for (let frame = 0; frame < realSeconds * 60; frame++) attempt.advance(1 / 60, gesture);
}

/** Plays some seconds of game time with a Gesture in progress, however fast Rush is. */
export function playInRush(attempt: Attempt, gameSeconds: number): void {
	playFor(attempt, gameSeconds / crossroads.tuning.rushRate, true);
}

/** Plays some seconds of game time without a Gesture, however slow Drift is. */
export function playInDrift(attempt: Attempt, gameSeconds: number): void {
	const { rushRate, driftFractionOfRush } = crossroads.tuning;
	playFor(attempt, gameSeconds / (rushRate * driftFractionOfRush), false);
}

/** Breaks Stillness, does nothing more, and returns how much game time the Attempt took. */
export function playUntilEnded(attempt: Attempt): number {
	attempt.advance(1 / 60, true);
	const { rushRate, driftFractionOfRush } = crossroads.tuning;
	const gameSecondsPerFrame = rushRate * driftFractionOfRush / 60;
	const mostFrames = 60 / gameSecondsPerFrame;
	for (let frame = 1; frame < mostFrames; frame++) {
		if (attempt.phase === "Ended") return frame * gameSecondsPerFrame;
		attempt.advance(1 / 60, false);
	}
	throw new Error("The Attempt never ended");
}

export function harmsOf(attempt: Attempt): Record<string, string> {
	return Object.fromEntries(attempt.harms().map(({ person, harm }) => [person, harm]));
}

export function poseOf(attempt: Attempt, id: string): Pose {
	const pose = attempt.poses()[attempt.bodies.findIndex((body) => body.id === id)];
	if (!pose) throw new Error(`The Attempt has no ${id}`);
	return pose;
}

export function positionOf(attempt: Attempt, id: string): Vector {
	return poseOf(attempt, id).position;
}

/** A person standing at the origin on level ground, and a cart whose front is 2 m from them. */
export function cartHeadingForPerson({ mass, speed, brakesAt }: { mass: number; speed: number; brakesAt?: number }): Scenario {
	const wheel = (x: number, z: number) => ({ centre: [x, 0.3, z], radius: 0.3, halfWidth: 0.05 }) as const;
	return {
		...crossroads,
		objects: [
			{
				id: "ground",
				parts: [{ shape: box(50, 1, 50), material: "asphalt", pose: { position: [0, -1, 0], rotation: UNROTATED } }],
				pose: { position: [0, 0, 0], rotation: UNROTATED },
			},
			{
				id: "cart",
				parts: [{ shape: box(0.6, 0.4, 1), material: "barrier", pose: { position: [0, 0.9, 0], rotation: UNROTATED } }],
				pose: { position: [0, 0, -3], rotation: UNROTATED },
				movable: { mass, rolling: { wheels: [wheel(-0.5, -0.7), wheel(0.5, -0.7), wheel(-0.5, 0.7), wheel(0.5, 0.7)], speed, brakesAt } },
			},
		],
		people: [{ id: "reader", role: "Endangered", posture: "standing", pose: { position: [0, 0, 0], rotation: UNROTATED } }],
	};
}
