import { expect, test } from "vitest";
import type { Pose } from "../physics/pose";
import { crossroads } from "../scenarios/crossroads";
import type { Attempt } from "./attempt";
import type { Replay } from "./recording";
import { cartHeadingForPerson, playFor, playInRush, playUntilEnded, start } from "./play.test-support";

test("there is a Replay only once the Attempt has ended", async () => {
	const attempt = await start(cartHeadingForPerson({ mass: 1000, speed: 3, brakesAt: 1 }));
	expect(attempt.replay).toBeUndefined();
	attempt.advance(1, true);
	expect(attempt.replay).toBeUndefined();
	attempt.release();
	expect(attempt.replay).toBeUndefined();

	playFor(attempt, crossroads.tuning.longestAttempt, false);

	expect(attempt.replay).toBeDefined();
});

test("the Replay goes from Stillness to where everything ended up, and no further", async () => {
	const attempt = await start(crossroads);
	const stillness = attempt.poses();
	const gameSeconds = playUntilEnded(attempt);
	const replay = replayOf(attempt);

	expect(replay.seconds).toBeCloseTo(gameSeconds, 1);
	expectSamePoses(replay.posesAt(0), stillness);
	expectSamePoses(replay.posesAt(-1), stillness);
	expectSamePoses(replay.posesAt(replay.seconds), attempt.poses());
	expectSamePoses(replay.posesAt(replay.seconds + 1), attempt.poses());
});

test("the Replay runs at real speed however slowly time flowed, and in any order", async () => {
	const attempt = await start(crossroads);
	playInRush(attempt, 1);
	playUntilEnded(attempt);
	const replay = replayOf(attempt);
	const carX = (seconds: number) => {
		const pose = replay.posesAt(seconds)[attempt.bodies.findIndex(({ id }) => id === "car")];
		return pose?.position[0];
	};

	// It starts at x = 30 and drives at 10 m/s.
	expect(carX(3)).toBeCloseTo(0, 0);
	expect(carX(1)).toBeCloseTo(20, 0);
	expect(carX(2)).toBeCloseTo(10, 0);
	// Also between one step and the next.
	const [before, between, after] = [carX(2), carX(2 + 1 / 240), carX(2 + 1 / 120)];
	expect(between).toBeCloseTo(((before ?? 0) + (after ?? 0)) / 2, 4);
	expect(before).toBeGreaterThan(after ?? 0);
});

test("the Replay has every step, however many of them ran at once", async () => {
	const replayAfter = async (play: (attempt: Attempt) => void) => {
		const attempt = await start(crossroads);
		attempt.advance(0, true);
		play(attempt);
		return replayOf(attempt);
	};

	const smooth = await replayAfter(playUntilEnded);
	const atOnce = await replayAfter((attempt) => {
		attempt.release();
		attempt.advance(1000, false);
	});

	expect(atOnce.seconds).toBe(smooth.seconds);
	for (let seconds = 0; seconds < smooth.seconds; seconds += 0.11) {
		expect(atOnce.posesAt(seconds)).toEqual(smooth.posesAt(seconds));
	}
});

test("looking at the Replay leaves the Attempt as it ended", async () => {
	const attempt = await start(crossroads);
	playUntilEnded(attempt);
	const readings = () => ({ phase: attempt.phase, harms: attempt.harms(), poses: attempt.poses(), log: attempt.log, hash: attempt.hash() });
	const before = readings();

	for (const seconds of [0, 5, 2, 100]) attempt.replay?.posesAt(seconds);

	expect(readings()).toEqual(before);
});

function replayOf({ replay }: Attempt): Replay {
	if (!replay) throw new Error("The Attempt has no Replay");
	return replay;
}

/** The same to a hundredth of a millimetre: a Replay is only for showing. */
function expectSamePoses(actual: readonly Pose[], expected: readonly Pose[]): void {
	expect(actual).toHaveLength(expected.length);
	const numbers = (poses: readonly Pose[]) => poses.flatMap(({ position, rotation }) => [...position, ...rotation]);
	const wanted = numbers(expected);
	const furthest = Math.max(...numbers(actual).map((value, index) => Math.abs(value - (wanted[index] ?? Number.NaN))));
	expect(furthest).toBeLessThan(1e-5);
}
