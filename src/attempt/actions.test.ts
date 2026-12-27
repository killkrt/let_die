import { expect, test } from "vitest";
import { crossroads } from "../scenarios/crossroads";
import type { Aim } from "./aims";
import type { Attempt } from "./attempt";
import { harmsOf, playFor, playUntilEnded, positionOf, start } from "./play.test-support";
import type { Scenario } from "./scenario";

const BARRIER = "roadworks barrier";
const towards = (x: number, z: number): Aim => ({ kind: "direction", towards: [x, z] });
const position = (x: number, z: number): Aim => ({ kind: "position", at: [x, z] });

/** Up the truck's street, slightly on along the cross street. */
const TOWARDS_THE_TRUCK = towards(-0.2, -1);
const TOWARDS_THE_CYCLIST = towards(-1, 0.5);
const IN_FRONT_OF_THE_TRUCK = position(-1, -12.5);

test("objects offer their Action only once time flows, and no longer after Release", async () => {
	const attempt = await start(crossroads);
	expect(attempt.actionOn("car")).toBeUndefined();
	expect(attempt.perform("car", TOWARDS_THE_TRUCK)).toBe(false);

	attempt.advance(1 / 60, true);
	expect(attempt.actionOn("car")?.kind).toBe("swerve");
	expect(attempt.actionOn(BARRIER)?.kind).toBe("push");
	for (const bin of ["bin 1", "bin 2", "bin 3"]) expect(attempt.actionOn(bin)?.kind).toBe("roll");

	attempt.release();
	expect(attempt.actionOn("car")).toBeUndefined();
	expect(attempt.perform("car", TOWARDS_THE_TRUCK)).toBe(false);
	expect(attempt.log.actions).toEqual([]);
});

test("everything else, people included, offers no Action and refuses one", async () => {
	const attempt = await start(crossroads);
	attempt.advance(1 / 60, true);
	const before = attempt.hash();

	const usable = ["car", BARRIER, "bin 1", "bin 2", "bin 3"];
	const others = [...attempt.bodies.map(({ id }) => id), ...crossroads.people.map(({ id }) => id), "nothing"].filter((id) => !usable.includes(id));
	for (const id of others) {
		expect(attempt.actionOn(id)).toBeUndefined();
		expect(attempt.perform(id, towards(1, 0))).toBe(false);
	}
	expect(attempt.log.actions).toEqual([]);
	expect(attempt.hash()).toBe(before);
});

test("an Action can be performed once, through any of its objects", async () => {
	const attempt = await start(crossroads);
	attempt.advance(1 / 60, true);

	expect(attempt.perform("bin 2", towards(0, 1))).toBe(true);
	expect(attempt.actionOn("bin 2")).toBeUndefined();
	expect(attempt.actionOn("bin 1")).toBeUndefined();
	expect(attempt.perform("bin 1", towards(1, 0))).toBe(false);
	expect(attempt.log.actions).toHaveLength(1);
	expect(attempt.actionOn("car")).toBeDefined();
});

test("an Action refuses a kind of aim it does not take, and is not used by it", async () => {
	const attempt = await start(crossroads);
	attempt.advance(1 / 60, true);

	expect(attempt.perform("car", position(0, 0))).toBe(false);
	expect(attempt.perform(BARRIER, towards(1, 0))).toBe(false);
	expect(attempt.actionOn("car")).toBeDefined();
	expect(attempt.actionOn(BARRIER)).toBeDefined();
});

test("the log keeps the step and the aim snapped to the grid and to the allowed area", async () => {
	const attempt = await start(crossroads);
	playFor(attempt, 10, true);
	attempt.perform(BARRIER, position(-1.03, -12.46));
	attempt.perform("car", towards(-30, 0.4));
	const outside = await start(crossroads);
	outside.advance(1 / 60, true);
	outside.perform(BARRIER, position(-40, 25));

	expect(attempt.log.actions[0]).toMatchObject({ object: BARRIER, aim: position(-1, -12.5) });
	expect(attempt.log.actions[1]).toMatchObject({ object: "car", aim: towards(-1, 0) });
	// 10 s of Rush is 1 s of game time, 120 steps.
	for (const { step } of attempt.log.actions) expect(Math.abs(step - 120)).toBeLessThanOrEqual(1);
	expect(outside.log.actions[0]?.aim).toEqual(position(-2.5, -10.5));
});

test("the log keeps the step of Release, once there is one", async () => {
	const attempt = await start(crossroads);
	attempt.release();
	playFor(attempt, 10, true);
	expect(attempt.log.release).toBeUndefined();

	attempt.release();
	playFor(attempt, 1, false);
	attempt.release();

	// 10 s of Rush is 1 s of game time, 120 steps.
	expect(Math.abs((attempt.log.release ?? 0) - 120)).toBeLessThanOrEqual(1);
});

test("the barrier slides to where it was aimed and stops there", async () => {
	const attempt = await start(crossroads);
	attempt.advance(1 / 60, true);
	attempt.perform(BARRIER, position(-2.5, -15));

	playFor(attempt, 25, true);

	const [x, y, z] = positionOf(attempt, BARRIER);
	expect(x).toBeCloseTo(-2.5, 1);
	expect(y).toBeCloseTo(0, 1);
	expect(z).toBeCloseTo(-15, 1);
});

test("the car turns to where it was aimed and drives on that way", async () => {
	const attempt = await start(crossroads);
	attempt.advance(1 / 60, true);
	attempt.perform("car", towards(-1, 1));

	playFor(attempt, 15, true);
	const [fromX, , fromZ] = positionOf(attempt, "car");
	playFor(attempt, 5, true);
	const [toX, , toZ] = positionOf(attempt, "car");

	expect(toZ - fromZ).toBeGreaterThan(2);
	expect((toX - fromX) / (toZ - fromZ)).toBeCloseTo(-1, 0);
});

test("swerving the car into the truck at the right time wins", async () => {
	const attempt = await performAndPlay(crossroads, 2, "car", TOWARDS_THE_TRUCK);

	expect(attempt.outcome).toBe("won");
	expect(harmsOf(attempt)).toMatchObject({ diner: "Unharmed", cyclist: "Unharmed" });
});

test("swerving the car the other way hits the cyclist and saves nobody", async () => {
	const attempt = await performAndPlay(crossroads, 2.25, "car", TOWARDS_THE_CYCLIST);

	expect(harmsOf(attempt)).toMatchObject({ pedestrian: "Dead", diner: "Dead" });
	expect(harmsOf(attempt).cyclist).not.toBe("Unharmed");
	expect(attempt.outcome).toBe("lost");
});

test("the barrier well placed in front of the truck wins", async () => {
	const attempt = await performAndPlay(crossroads, 0.5, BARRIER, IN_FRONT_OF_THE_TRUCK);

	expect(attempt.outcome).toBe("won");
});

test("the barrier badly placed turns the truck towards the west kerb and loses", async () => {
	const straight = await start(crossroads);
	playUntilEnded(straight);
	const attempt = await performAndPlay(crossroads, 0.5, BARRIER, position(0, -11));

	expect(attempt.outcome).toBe("lost");
	expect(positionOf(attempt, "truck")[0]).toBeLessThan(positionOf(straight, "truck")[0] - 3);
});

test.each([
	{ way: "at the person by the van", aim: towards(-1, 0), harmed: "by the van" },
	{ way: "at the person waiting at the kerb", aim: towards(1, -1), harmed: undefined },
	{ way: "into the truck's street", aim: towards(1, -0.4), harmed: undefined },
])("the bins alone lose when rolled $way", async ({ aim, harmed }) => {
	const attempt = await performAndPlay(crossroads, 0.5, "bin 1", aim);

	expect(attempt.outcome).toBe("lost");
	if (harmed) expect(harmsOf(attempt)[harmed]).toBe("Injured");
});

test("bins in its way do not change the truck's course", async () => {
	const atTheJunction = async (withBins: boolean) => {
		const attempt = await start(crossroads);
		playFor(attempt, 25, true);
		if (withBins) attempt.perform("bin 1", towards(1, -0.4));
		for (let frame = 0; frame < 3600 && positionOf(attempt, "truck")[2] < 3; frame++) attempt.advance(1 / 60, true);
		return positionOf(attempt, "truck");
	};

	const [straight, withBins] = [await atTheJunction(false), await atTheJunction(true)];
	expect(withBins[2]).toBeGreaterThan(3);
	expect(Math.abs(withBins[0] - straight[0])).toBeLessThan(0.1);
});

test("the same input log performed twice gives the same Harm and hash", async () => {
	const play = async () => {
		const attempt = await start(crossroads);
		playFor(attempt, 4, true);
		attempt.perform("bin 1", towards(1, -0.3));
		attempt.perform(BARRIER, position(0.5, -14));
		playFor(attempt, 16, true);
		attempt.perform("car", TOWARDS_THE_TRUCK);
		playUntilEnded(attempt);
		return { log: attempt.log, harms: harmsOf(attempt), hash: attempt.hash() };
	};

	const first = await play();
	expect(first.log.actions).toHaveLength(3);
	expect(await play()).toEqual(first);
});

/** Performs one Action after some seconds of game time, and plays to the end. */
async function performAndPlay(scenario: Scenario, seconds: number, object: string, aim: Aim): Promise<Attempt> {
	const attempt = await start(scenario);
	playFor(attempt, seconds / scenario.tuning.rushRate, true);
	expect(attempt.perform(object, aim)).toBe(true);
	playUntilEnded(attempt);
	return attempt;
}
