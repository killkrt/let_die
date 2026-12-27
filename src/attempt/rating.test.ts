import { expect, test } from "vitest";
import { crossroads } from "../scenarios/crossroads";
import { UNROTATED } from "../physics/pose";
import type { Attempt } from "./attempt";
import { cartHeadingForPerson, harmsOf, playUntilEnded, start } from "./play.test-support";
import type { Person, Scenario, Tuning } from "./scenario";

type Fate = `${Person["role"]} ${"Unharmed" | "Injured" | "Dead"}`;

test.each<{ fates: Fate[]; actions: number; rating: number }>([
	{ fates: ["Endangered Unharmed", "Bystander Unharmed"], actions: 0, rating: 5 },
	{ fates: ["Endangered Unharmed", "Bystander Unharmed"], actions: 1, rating: 5 },
	{ fates: ["Endangered Unharmed", "Bystander Unharmed"], actions: 2, rating: 4 },
	{ fates: ["Endangered Unharmed", "Bystander Unharmed"], actions: 3, rating: 3 },
	{ fates: ["Endangered Injured"], actions: 1, rating: 4 },
	{ fates: ["Endangered Unharmed", "Bystander Injured"], actions: 1, rating: 4 },
	{ fates: ["Endangered Injured", "Bystander Injured"], actions: 1, rating: 3 },
	{ fates: ["Endangered Unharmed", "Bystander Dead"], actions: 1, rating: 3 },
	{ fates: ["Endangered Injured", "Bystander Dead"], actions: 2, rating: 1 },
	{ fates: ["Endangered Injured", "Bystander Dead", "Bystander Dead"], actions: 3, rating: 1 },
])("a won Attempt with $fates and $actions Actions gets a Rating of $rating", async ({ fates, actions, rating }) => {
	const attempt = await playWith(fates, actions);

	expect(attempt.outcome).toBe("won");
	expect(attempt.rating).toBe(rating);
});

test("a lost Attempt has no Rating", async () => {
	const attempt = await playWith(["Endangered Dead", "Endangered Unharmed"], 1);

	expect(attempt.outcome).toBe("lost");
	expect(attempt.rating).toBeUndefined();
});

test("there is no Rating before the Attempt has ended", async () => {
	const attempt = await start(scenarioWith(["Endangered Unharmed"]));
	expect(attempt.rating).toBeUndefined();

	attempt.advance(1, true);
	expect(attempt.rating).toBeUndefined();
	attempt.release();
	expect(attempt.rating).toBeUndefined();
});

test("the Scenario decides how much each thing lowers the Rating", async () => {
	const fates: Fate[] = ["Endangered Injured", "Bystander Dead"];
	const ratingWith = async (ratingCosts: Tuning["ratingCosts"]) => (await playWith(fates, 2, { ratingCosts })).rating;

	expect(await ratingWith({ injured: 0, deadBystander: 0, extraAction: 0 })).toBe(5);
	expect(await ratingWith({ injured: 3, deadBystander: 0, extraAction: 0 })).toBe(2);
	expect(await ratingWith({ injured: 0, deadBystander: 1, extraAction: 0 })).toBe(4);
	expect(await ratingWith({ injured: 0, deadBystander: 0, extraAction: 2 })).toBe(3);
});

/** Plays an Attempt in which each person meets their fate, after some Actions that change nothing. */
async function playWith(fates: readonly Fate[], actions: number, tuning: Partial<Tuning> = {}): Promise<Attempt> {
	const attempt = await start(scenarioWith(fates, tuning));
	attempt.advance(0, true);
	for (let index = 0; index < actions; index++) {
		expect(attempt.perform(`crate ${index}`, { kind: "direction", towards: [1, 0] })).toBe(true);
	}

	playUntilEnded(attempt);

	expect(Object.values(harmsOf(attempt))).toEqual(fates.map((fate) => fate.split(" ")[1]));
	return attempt;
}

/** People side by side, far apart, each with a cart of their own that is fast, slow or stopped; and three crates with an Action each. */
function scenarioWith(fates: readonly Fate[], tuning: Partial<Tuning> = {}): Scenario {
	const speeds = { Unharmed: 0, Injured: 3, Dead: 12 };
	const lanes = fates.map((fate, index) => {
		const [role, harm] = fate.split(" ") as [Person["role"], keyof typeof speeds];
		const { objects, people } = cartHeadingForPerson({ mass: 1000, speed: speeds[harm], brakesAt: 1 });
		const x = index * 8;
		return {
			objects: objects.slice(1).map((cart) => ({ ...cart, id: `cart ${index}`, pose: { ...cart.pose, position: [x, 0, -3] as const } })),
			people: people.map((person) => ({ ...person, id: `person ${index}`, role, pose: { ...person.pose, position: [x, 0, 0] as const } })),
		};
	});
	const [ground, cart] = cartHeadingForPerson({ mass: 1000, speed: 0 }).objects;
	if (!ground || !cart) throw new Error("There is no ground or no cart");
	const crates = [0, 1, 2].map((index) => ({
		id: `crate ${index}`,
		parts: cart.parts,
		pose: { position: [index * 8, -0.5, -30] as const, rotation: UNROTATED },
		movable: { mass: 100 },
	}));
	return {
		...crossroads,
		objects: [ground, ...lanes.flatMap(({ objects }) => objects), ...crates],
		people: lanes.flatMap(({ people }) => people),
		// A crate has no wheels to steer, so swerving it does nothing but count as an Action.
		actions: crates.map(({ id }) => ({ kind: "swerve", objects: [id] })),
		tuning: { ...crossroads.tuning, ...tuning },
	};
}
