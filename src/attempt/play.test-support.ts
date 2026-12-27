import { onTestFinished } from "vitest";
import { crossroads } from "../scenarios/crossroads";
import type { Pose } from "../physics/pose";
import type { Vector } from "../physics/shapes";
import { type Attempt, createAttempt } from "./attempt";
import type { Scenario } from "./scenario";

// How the tests play an Attempt and read what a player could see of it.

/** Creates an Attempt and frees it when the test is over. */
export async function start(scenario: Scenario): Promise<Attempt> {
	const attempt = await createAttempt(scenario);
	onTestFinished(() => attempt.destroy());
	return attempt;
}

/** Lets real time pass as the shell does, 60 frames a second. */
export function playFor(attempt: Attempt, realSeconds: number, gesture: boolean): void {
	for (let frame = 0; frame < realSeconds * 60; frame++) attempt.advance(1 / 60, gesture);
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
