import { expect, onTestFinished, test } from "vitest";
import { crossroads } from "../scenarios/crossroads";
import { type Pose, UNROTATED } from "../physics/pose";
import { box, type Vector } from "../physics/shapes";
import { type Attempt, createAttempt } from "./attempt";
import type { Person, Scenario, SceneObject } from "./scenario";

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
	playFor(attempt, 7, true);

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

test("a person struck hard is thrown as a body in one piece", async () => {
	const attempt = await start(cartHeadingForPerson({ mass: 1000, speed: 8 }));

	playFor(attempt, 20, true);

	const torso = positionOf(attempt, "reader: torso");
	expect(torso[2]).toBeGreaterThan(3);
	expect(torso[1]).toBeLessThan(0.6);
	// No part of a jointed body can be further from the torso than the body is tall.
	for (const { id } of attempt.bodies.filter(({ person }) => person === "reader")) {
		expect(distance(positionOf(attempt, id), torso)).toBeLessThan(1.8);
	}
});

test("a person struck while walking is thrown the way they were hit, at a speed that makes sense", async () => {
	const scenario = cartHeadingForPerson({ mass: 1000, speed: 8 });
	const walker: Person = {
		id: "reader",
		role: "Endangered",
		posture: "standing",
		pose: { position: [-0.5, 0, 0], rotation: facingPlusX },
		walk: { speed: 2, distance: 5 },
	};
	const attempt = await start({ ...scenario, people: [walker] });

	// A joint can whip a part forward, but never to twice the speed of the cart.
	const fastest = 2 * 8;
	const gameSeconds = 0.1 * scenario.tuning.rushRate;
	let last = positionOf(attempt, "reader: torso");
	for (let tenth = 0; tenth < 200; tenth++) {
		playFor(attempt, 0.1, true);
		const now = positionOf(attempt, "reader: torso");
		expect(distance(last, now)).toBeLessThan(fastest * gameSeconds);
		last = now;
	}
	expect(last[2]).toBeGreaterThan(2);
});

test("a person who walks into something heavy that stands still keeps walking, unharmed", async () => {
	const scenario = cartHeadingForPerson({ mass: 2000, speed: 0 });
	const walker: Person = {
		id: "reader",
		role: "Bystander",
		posture: "standing",
		pose: { position: [-3, 0, -3], rotation: facingPlusX },
		walk: { speed: 1.5, distance: 6 },
	};
	// Something else has to keep rolling, or the Attempt would end before they get there.
	const [ground, cart] = scenario.objects;
	const rolling = { ...cartHeadingForPerson({ mass: 100, speed: 1 }).objects[1], id: "other cart", pose: { position: [20, 0, 0], rotation: UNROTATED } } as SceneObject;
	const attempt = await start({ ...scenario, objects: [ground, cart, rolling] as SceneObject[], people: [walker] });

	playFor(attempt, 45, true);

	expectNear(positionOf(attempt, "reader: torso"), [3, 1.32, -3]);
	expect(harmsOf(attempt)).toEqual({ reader: "Unharmed" });
});

test("a person barely touched does not react", async () => {
	const attempt = await start(cartHeadingForPerson({ mass: 5, speed: 2 }));
	const before = structuredClone(poseOf(attempt, "reader: torso"));

	playFor(attempt, 25, true);

	expect(positionOf(attempt, "cart")[2]).toBeGreaterThan(-1);
	expect(poseOf(attempt, "reader: torso")).toEqual(before);
});

test.each([
	{ blow: "a touch too light to move them", mass: 5, speed: 2, harm: "Unharmed", outcome: "won" },
	{ blow: "a slow cart that knocks them down", mass: 1000, speed: 3, harm: "Injured", outcome: "won" },
	{ blow: "a fast cart", mass: 1000, speed: 12, harm: "Dead", outcome: "lost" },
])("an Endangered ends up $harm after $blow, and the Attempt is $outcome", async ({ mass, speed, harm, outcome }) => {
	const attempt = await start(cartHeadingForPerson({ mass, speed, brakesAt: 1 }));
	expect(attempt.outcome).toBeUndefined();

	playUntilEnded(attempt);

	expect(harmsOf(attempt)).toEqual({ reader: harm });
	expect(attempt.outcome).toBe(outcome);
});

test("a Dead Bystander does not lose the Attempt", async () => {
	const scenario = cartHeadingForPerson({ mass: 1000, speed: 12, brakesAt: 1 });
	const attempt = await start({ ...scenario, people: scenario.people.map((person) => ({ ...person, role: "Bystander" })) });

	playUntilEnded(attempt);

	expect(harmsOf(attempt)).toEqual({ reader: "Dead" });
	expect(attempt.outcome).toBe("won");
});

test("the thresholds of the Scenario decide the Harm an impact does", async () => {
	const scenario = cartHeadingForPerson({ mass: 1000, speed: 12, brakesAt: 1 });
	const attempt = await start({ ...scenario, tuning: { ...scenario.tuning, injuredThreshold: 90, deadThreshold: 100 } });

	playUntilEnded(attempt);

	expect(harmsOf(attempt)).toEqual({ reader: "Unharmed" });
});

test("the Attempt ends once everything is at rest, and nothing moves afterwards", async () => {
	const attempt = await start(cartHeadingForPerson({ mass: 1000, speed: 3, brakesAt: 1 }));

	const seconds = playUntilEnded(attempt);
	expect(seconds).toBeLessThan(crossroads.tuning.longestAttempt);
	const [poses, hash] = [structuredClone(attempt.poses()), attempt.hash()];
	playFor(attempt, 20, true);

	expect(attempt.phase).toBe("Ended");
	expect(attempt.poses()).toEqual(poses);
	expect(attempt.hash()).toBe(hash);
});

test("an Attempt in which something never stops ends at the cap of game time", async () => {
	const scenario = cartHeadingForPerson({ mass: 1000, speed: 1 });
	const attempt = await start({ ...scenario, people: [], tuning: { ...scenario.tuning, longestAttempt: 3 } });

	playFor(attempt, 29.5, true);
	expect(attempt.phase).toBe("Rush");
	playFor(attempt, 1, true);
	expect(attempt.phase).toBe("Ended");
});

test("doing nothing at the crossroads loses: the truck leaves both Endangered Dead and every Bystander Unharmed", async () => {
	const attempt = await start(crossroads);

	const seconds = playUntilEnded(attempt);

	expect(seconds).toBeLessThan(crossroads.tuning.longestAttempt);
	expect(harmsOf(attempt)).toEqual({
		pedestrian: "Dead",
		diner: "Dead",
		"waiting at the kerb": "Unharmed",
		cyclist: "Unharmed",
		"by the van": "Unharmed",
		walker: "Unharmed",
	});
	expect(attempt.outcome).toBe("lost");
});

test("left alone at the crossroads, the Attempt also ends at the cap when that comes first", async () => {
	const attempt = await start({ ...crossroads, tuning: { ...crossroads.tuning, longestAttempt: 4.5 } });

	expect(playUntilEnded(attempt)).toBeCloseTo(4.5, 1);
	expect(harmsOf(attempt)).toMatchObject({ pedestrian: "Dead", diner: "Unharmed" });
});

test("after Release time flows at real speed, with or without a Gesture", async () => {
	const attempt = await start({ ...crossroads, people: [strollerAlongX({ speed: 1, distance: 100 })] });
	const walked = () => positionOf(attempt, "stroller: head")[0];
	attempt.advance(1 / 60, true);

	attempt.release();
	expect(attempt.phase).toBe("Released");
	playFor(attempt, 2, false);
	expect(walked()).toBeCloseTo(2, 1);
	playFor(attempt, 2, true);
	expect(walked()).toBeCloseTo(4, 1);
	expect(attempt.phase).toBe("Released");
});

test("there is nothing to Release during Stillness", async () => {
	const attempt = await start(crossroads);
	const before = structuredClone(attempt.poses());

	attempt.release();
	playFor(attempt, 2, false);

	expect(attempt.phase).toBe("Stillness");
	expect(attempt.poses()).toEqual(before);
});

test("Release runs to the end and changes nothing but the time it takes", async () => {
	const waited = await start(crossroads);
	playUntilEnded(waited);
	const released = await start(crossroads);
	released.advance(1 / 60, true);
	released.release();

	playFor(released, crossroads.tuning.longestAttempt, false);
	expect(released.phase).toBe("Ended");
	expect(harmsOf(released)).toEqual(harmsOf(waited));
	expect(released.hash()).toBe(waited.hash());

	released.release();
	expect(released.phase).toBe("Ended");
});

test("a retry starts from exactly the same Stillness and, without Actions, ends exactly the same way", async () => {
	const play = async () => {
		const attempt = await createAttempt(crossroads);
		const stillness = { phase: attempt.phase, poses: attempt.poses() };
		playUntilEnded(attempt);
		const end = { harms: harmsOf(attempt), poses: attempt.poses(), hash: attempt.hash() };
		attempt.destroy();
		return { stillness, end };
	};

	const first = await play();
	expect(await play()).toEqual(first);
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

/** A person standing at the origin on level ground, and a cart whose front is 2 m from them. */
function cartHeadingForPerson({ mass, speed, brakesAt }: { mass: number; speed: number; brakesAt?: number }): Scenario {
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

function distance(a: Vector, b: Vector): number {
	return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

/** Lets real time pass as the shell does, 60 frames a second. */
function playFor(attempt: Attempt, realSeconds: number, gesture: boolean): void {
	for (let frame = 0; frame < realSeconds * 60; frame++) attempt.advance(1 / 60, gesture);
}

/** Breaks Stillness, does nothing more, and returns how much game time the Attempt took. */
function playUntilEnded(attempt: Attempt): number {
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

function harmsOf(attempt: Attempt): Record<string, string> {
	return Object.fromEntries(attempt.harms().map(({ person, harm }) => [person, harm]));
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
