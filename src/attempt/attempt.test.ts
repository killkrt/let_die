import { expect, test } from "vitest";
import { crossroads } from "../scenarios/crossroads";
import { createAttempt } from "./attempt";
import type { Scenario } from "./scenario";

test("an Attempt at the crossroads starts in Stillness", () => {
	expect(createAttempt(crossroads).phase).toBe("Stillness");
});

test("waiting without a Gesture leaves every pose untouched", () => {
	const attempt = createAttempt(crossroads);
	const before = structuredClone(attempt.poses());

	for (let frame = 0; frame < 600; frame++) attempt.advance(1 / 60);
	attempt.advance(3600);

	expect(before.length).toBeGreaterThan(0);
	expect(attempt.poses()).toEqual(before);
	expect(attempt.phase).toBe("Stillness");
});

test("the Attempt reports where each object and each part of a person is", () => {
	const facingPlusX = [0, Math.SQRT1_2, 0, Math.SQRT1_2] as const;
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
	const attempt = createAttempt(scenario);
	const poseOf = (id: string) => attempt.poses()[attempt.bodies.findIndex((body) => body.id === id)];

	expect(poseOf("crate")).toEqual({ position: [3, 0, -2], rotation: facingPlusX });
	// Seated facing +x: the head is above the seat and the shins are in front of it, 9 cm to each side.
	expectNear(poseOf("reader: head")?.position, [10, 1.21, 5]);
	expectNear(poseOf("reader: left lower leg")?.position, [10.44, 0.25, 5.09]);
	expectNear(poseOf("reader: right lower leg")?.position, [10.44, 0.25, 4.91]);
});

function expectNear(actual: readonly number[] | undefined, expected: readonly number[]): void {
	expect(actual).toHaveLength(expected.length);
	expected.forEach((value, index) => expect(actual?.[index]).toBeCloseTo(value, 9));
}
