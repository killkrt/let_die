import { expect, test } from "vitest";
import type { Aim } from "../attempt/aims";
import { type Attempt, type InputLog, rerunAttempt } from "../attempt/attempt";
import { BARRIER, harmsOf, positionOf, rerun, TRUCK_HALF_WIDTH } from "../attempt/play.test-support";
import { STEPS_PER_SECOND } from "../attempt/simulation";
import { REFERENCE_HASH, REFERENCE_LOG } from "../check/reference";
import { crossroads } from "./crossroads";

// Whether the crossroads is a fair puzzle. What counts as fair, and why, is in ticket 07 of milestone 1.

/** Where the west kerb of the truck's street runs. */
const WEST_KERB = -4;

const position = (x: number, z: number): Aim => ({ kind: "position", at: [x, z] });
/** In degrees: 0 is straight on for the car, 90 is up the truck's street, 270 is down the other one. The core snaps it. */
const heading = (degrees: number): Aim => {
	const radians = (degrees * Math.PI) / 180;
	return { kind: "direction", towards: [-Math.cos(radians), -Math.sin(radians)] };
};

/** One Action after some seconds of game time, and nothing else. */
const only = (object: string, seconds: number, aim: Aim): InputLog => ({
	actions: [{ step: Math.round(seconds * STEPS_PER_SECOND), object, aim }],
});

const CAR_LINE = { seconds: 1.9, degrees: 90 };
const BARRIER_LINE = { seconds: 0.5, x: -0.75, z: -13 };

test.each([
	{ line: "the car alone, up the truck's street", log: only("car", CAR_LINE.seconds, heading(CAR_LINE.degrees)) },
	{ line: "the barrier alone, in the truck's lane", log: only(BARRIER, BARRIER_LINE.seconds, position(BARRIER_LINE.x, BARRIER_LINE.z)) },
])("$line saves everyone, with the highest Rating", async ({ log }) => {
	const attempt = await rerun(log);

	expect(attempt.outcome).toBe("won");
	expect(attempt.rating).toBe(5);
	expect(new Set(Object.values(harmsOf(attempt)))).toEqual(new Set(["Unharmed"]));
});

/** Half a second of real time in Rush, the least a player should be allowed. */
const TIMING_SPREAD = 0.1;
/** What a finger 10 px off does to an aim up the street, on the smallest phone. */
const HEADING_SPREAD = 17;
/** What a finger 10 px off does to a position from side to side, on the smallest phone. */
const SIDEWAYS_SPREAD = 1.25;
/** Collisions are chaotic, so a lone aim among the winning ones may still lose. */
const FAIR_SHARE = 0.95;

test("the car wins however roughly it is aimed and timed", async () => {
	const logs = around(CAR_LINE.seconds, TIMING_SPREAD, 5).flatMap((seconds) =>
		around(CAR_LINE.degrees, HEADING_SPREAD, 5).map((degrees) => only("car", seconds, heading(degrees))),
	);

	expect(await shareOfWins(logs)).toBeGreaterThanOrEqual(FAIR_SHARE);
});

test("the barrier wins however roughly it is placed in the truck's lane, however far up the road", async () => {
	// Depth is so hard to judge from the Opening View that all of the road must do.
	const logs = [-14.25, -13, -11.75, -10.5].flatMap((z) =>
		around(BARRIER_LINE.x, SIDEWAYS_SPREAD, 6).map((x) => only(BARRIER, BARRIER_LINE.seconds, position(x, z))),
	);

	expect(await shareOfWins(logs)).toBeGreaterThanOrEqual(FAIR_SHARE);
});

test("the barrier wins whenever it is pushed, long enough before the truck arrives", async () => {
	const logs = [0, 2, 3.5].flatMap((seconds) =>
		around(BARRIER_LINE.x, SIDEWAYS_SPREAD, 3).map((x) => only(BARRIER, seconds, position(x, BARRIER_LINE.z))),
	);

	expect(await shareOfWins(logs)).toBeGreaterThanOrEqual(FAIR_SHARE);
});

test("the barrier badly placed, so that it only catches the near corner of the truck, sends it west, past the line of the kerb, and loses", async () => {
	const attempt = await rerun(only(BARRIER, BARRIER_LINE.seconds, position(0.75, BARRIER_LINE.z)));

	expect(attempt.outcome).toBe("lost");
	expect(positionOf(attempt, "truck")[0] - TRUCK_HALF_WIDTH).toBeLessThan(WEST_KERB);
});

test("swerving the car the other way hits the cyclist and saves nobody", async () => {
	const attempt = await rerun(only("car", 2.25, { kind: "direction", towards: [-1, 0.5] }));

	expect(attempt.outcome).toBe("lost");
	expect(harmsOf(attempt)).toMatchObject({ pedestrian: "Dead", diner: "Dead" });
	expect(harmsOf(attempt).cyclist).not.toBe("Unharmed");
});

test("the bins alone never win, wherever and whenever they are rolled", async () => {
	const logs = [0, 1.5, 3].flatMap((seconds) =>
		Array.from({ length: 8 }, (_, eighth) => only("bin 1", seconds, heading(eighth * 45))),
	);

	expect(await shareOfWins(logs)).toBe(0);
});

test("the bins can knock a Bystander over", async () => {
	expect(harmsOf(await rerun(only("bin 1", 0.5, heading(0))))["by the van"]).toBe("Injured");
});

test("the truck never rolls off the edge of the ground, however far across the road the barrier is", async () => {
	const logs = around(0.25, 2.25, 7).map((x) => only(BARRIER, BARRIER_LINE.seconds, position(x, -14.25)));

	expect(Math.min(...(await readEach(logs, (attempt) => positionOf(attempt, "truck")[1])))).toBeGreaterThan(-1);
});

test("the reference Attempt, which the check page plays on every device, ends with the pinned hash", async () => {
	const attempt = await rerun(REFERENCE_LOG);

	expect(Object.values(harmsOf(attempt))).toContain("Injured");
	expect(attempt.hash()).toBe(REFERENCE_HASH);
});

/** `count` values from `middle - spread` to `middle + spread`. */
function around(middle: number, spread: number, count: number): number[] {
	return Array.from({ length: count }, (_, index) => middle - spread + (2 * spread * index) / (count - 1));
}

async function shareOfWins(logs: readonly InputLog[]): Promise<number> {
	const outcomes = await readEach(logs, ({ outcome }) => outcome);
	return outcomes.filter((outcome) => outcome === "won").length / logs.length;
}

/** Plays many Attempts one after the other, freeing each before the next: there is no memory for all of them at once. */
async function readEach<Reading>(logs: readonly InputLog[], read: (attempt: Attempt) => Reading): Promise<Reading[]> {
	const readings: Reading[] = [];
	for (const log of logs) {
		const attempt = await rerunAttempt(crossroads, log);
		readings.push(read(attempt));
		attempt.destroy();
	}
	return readings;
}
