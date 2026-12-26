import { expect, onTestFinished, test } from "vitest";
import { crossroads } from "../scenarios/crossroads";
import type { Pose } from "../physics/pose";
import type { Vector } from "../physics/shapes";
import { type Attempt, createAttempt } from "./attempt";
import type { Person, Scenario } from "./scenario";

const facingPlusX = [0, Math.SQRT1_2, 0, Math.SQRT1_2] as const;
const TRUCK_HALF_LENGTH = 3.85;
const TRUCK_HALF_WIDTH = 1.25;

test("an Attempt at the crossroads starts in Stillness", async () => {
	const attempt = await start(crossroads);

	expect(attempt.phase).toBe("Stillness");
});

test("waiting without a Gesture leaves every pose untouched", async () => {
	const attempt = await start(crossroads);
	const before = structuredClone(attempt.poses());

	for (let frame = 0; frame < 600; frame++) attempt.advance(1 / 60, false);
	attempt.advance(3600, false);

	expect(before.length).toBeGreaterThan(0);
	expect(attempt.poses()).toEqual(before);
	expect(attempt.phase).toBe("Stillness");
});

test("the Attempt reports where each object and each part of a person is", async () => {
	const scenario: Scenario = {
		...crossroads,
		objects: [
			{
				id: "crate",
				parts: [{ shape: { kind: "box", halfExtent: [1, 1, 1] }, material: "furniture", pose: { position: [0, 1, 0], rotation: [0, 0, 0, 1] } }],
				pose: { position: [3, 0, -2], rotation: facingPlusX },
			},
		],
		people: [{ id: "reader", role: "Bystander", posture: "seated", pose: { position: [10, 0, 5], rotation: facingPlusX } }],
	};
	const attempt = await start(scenario);

	expectNear(positionOf(attempt, "crate"), [3, 0, -2]);
	expectNear(poseOf(attempt, "crate").rotation, facingPlusX, 6);
	// Seated facing +x: the head is above the seat and the shins are in front of it, 9 cm to each side.
	expectNear(positionOf(attempt, "reader: head"), [10, 1.21, 5]);
	expectNear(positionOf(attempt, "reader: left lower leg"), [10.44, 0.25, 5.09]);
	expectNear(positionOf(attempt, "reader: right lower leg"), [10.44, 0.25, 4.91]);
});

test("the first Gesture breaks Stillness, and time never stops again", async () => {
	const attempt = await start(crossroads);

	attempt.advance(1 / 60, true);
	expect(attempt.phase).toBe("Rush");
	attempt.advance(1 / 60, false);
	expect(attempt.phase).toBe("Drift");
	attempt.advance(60, false);
	expect(attempt.phase).toBe("Drift");
	attempt.advance(1 / 60, true);
	expect(attempt.phase).toBe("Rush");
});

test("game time runs at a tenth of real speed in Rush and at half of that in Drift", async () => {
	const attempt = await start({ ...crossroads, people: [strollerAlongX({ speed: 1, distance: 100 })] });
	const walked = () => positionOf(attempt, "stroller: head")[0];

	playFor(attempt, 20, true);
	expect(walked()).toBeCloseTo(2, 1);
	playFor(attempt, 20, false);
	expect(walked()).toBeCloseTo(3, 1);
});

test("a person who walks goes straight ahead to the end of their path and stops there", async () => {
	const attempt = await start({ ...crossroads, people: [strollerAlongX({ speed: 2, distance: 3 })] });
	const [startX, startY, startZ] = positionOf(attempt, "stroller: torso");

	playFor(attempt, 10, true);
	expectNear(positionOf(attempt, "stroller: torso"), [startX + 2, startY, startZ], 1);
	playFor(attempt, 60, true);
	expectNear(positionOf(attempt, "stroller: torso"), [startX + 3, startY, startZ]);
});

test("the truck rolls down the slope and through the crossing, keeping to its side of the street", async () => {
	const attempt = await start(crossroads);
	const [startX, startY] = positionOf(attempt, "truck");
	expect(startY).toBeGreaterThan(8);

	let previousZ = Number.NEGATIVE_INFINITY;
	for (let tenth = 0; tenth < 40; tenth++) {
		playFor(attempt, 1, true);
		const [x, , z] = positionOf(attempt, "truck");
		expect(z).toBeGreaterThan(previousZ);
		expect(x).toBeCloseTo(startX, 1);
		previousZ = z;
	}
	playFor(attempt, 5, true);

	// Past the crossing, which is centred on z = -8.5, and down on the level street.
	const [, y, z] = positionOf(attempt, "truck");
	expect(z).toBeGreaterThan(-4);
	expect(y).toBeCloseTo(0, 1);
});

test("the car drives straight along the cross street", async () => {
	const attempt = await start(crossroads);

	// 3 s of game time at 8 m/s, from x = 24.
	playFor(attempt, 30, true);
	const [x, y, z] = positionOf(attempt, "car");
	expect(x).toBeCloseTo(0, 0);
	expectNear([y, z], [0, -1.6], 2);
});

test("the pedestrian is still in the truck's way when it reaches the crossing", async () => {
	const attempt = await start(crossroads);
	const pedestrian = () => positionOf(attempt, "pedestrian: pelvis");
	const truckFront = () => positionOf(attempt, "truck")[2] + TRUCK_HALF_LENGTH;
	const [startX, , crossingZ] = pedestrian();

	for (let frame = 0; frame < 60 * 60 && truckFront() < crossingZ; frame++) attempt.advance(1 / 60, true);

	expect(truckFront()).toBeGreaterThanOrEqual(crossingZ);
	expect(pedestrian()[0]).toBeLessThan(startX - 1);
	expect(Math.abs(pedestrian()[0] - positionOf(attempt, "truck")[0])).toBeLessThan(TRUCK_HALF_WIDTH);
});

test("things nobody touches stay exactly where they are", async () => {
	const attempt = await start(crossroads);
	const untouched = ["van", "bicycle", "roadworks barrier", "bin 1", "bin 2", "bin 3"];
	const before = untouched.map((id) => positionOf(attempt, id));

	playFor(attempt, 60, true);

	expect(untouched.map((id) => positionOf(attempt, id))).toEqual(before);
});

test.each([
	{ phase: "Drift", gesture: false, metresPerFrame: 1 / 60 / 20 },
	{ phase: "Rush", gesture: true, metresPerFrame: 1 / 60 / 10 },
])("everything moves a little in every frame of $phase", async ({ gesture, metresPerFrame }) => {
	const attempt = await start({ ...crossroads, people: [strollerAlongX({ speed: 1, distance: 100 })] });
	playFor(attempt, 1, true);

	for (let frame = 0; frame < 120; frame++) {
		const [strollerBefore] = positionOf(attempt, "stroller: head");
		const [carBefore] = positionOf(attempt, "car");
		attempt.advance(1 / 60, gesture);
		expect(positionOf(attempt, "stroller: head")[0] - strollerBefore).toBeCloseTo(metresPerFrame, 6);
		expect(carBefore - positionOf(attempt, "car")[0]).toBeCloseTo(8 * metresPerFrame, 4);
	}
});

test("the same timed Gestures give the same physics state hash", async () => {
	const play = async (gestureSeconds: number) => {
		const attempt = await start(crossroads);
		playFor(attempt, 3, false);
		playFor(attempt, gestureSeconds, true);
		playFor(attempt, 20, false);
		return attempt.hash();
	};

	const hash = await play(40);
	expect(hash).toMatch(/^[0-9a-f]{16}$/);
	expect(await play(40)).toBe(hash);
	expect(await play(41)).not.toBe(hash);
});

/** Creates an Attempt and frees it when the test is over. */
async function start(scenario: Scenario): Promise<Attempt> {
	const attempt = await createAttempt(scenario);
	onTestFinished(() => attempt.destroy());
	return attempt;
}

function strollerAlongX(walk: Person["walk"]): Person {
	return { id: "stroller", role: "Bystander", posture: "standing", pose: { position: [0, 0, 40], rotation: facingPlusX }, walk };
}

/** Lets real time pass as the shell does, 60 frames a second. */
function playFor(attempt: Attempt, realSeconds: number, gesture: boolean): void {
	for (let frame = 0; frame < realSeconds * 60; frame++) attempt.advance(1 / 60, gesture);
}

function poseOf(attempt: Attempt, id: string): Pose {
	const pose = attempt.poses()[attempt.bodies.findIndex((body) => body.id === id)];
	if (!pose) throw new Error(`The Attempt has no ${id}`);
	return pose;
}

function positionOf(attempt: Attempt, id: string): Vector {
	return poseOf(attempt, id).position;
}

function expectNear(actual: readonly number[], expected: readonly number[], decimals = 9): void {
	expect(actual).toHaveLength(expected.length);
	expected.forEach((value, index) => expect(actual[index]).toBeCloseTo(value, decimals));
}
