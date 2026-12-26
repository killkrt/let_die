import { expect, test } from "vitest";
import { runProofScene } from "./proof-scene";
import { REFERENCE_HASH } from "./reference";

test("running the proof scene twice gives the same physics state hash", async () => {
	const first = await runProofScene();
	const second = await runProofScene();

	expect(first.hash).toMatch(/^[0-9a-f]{16}$/);
	expect(second.hash).toBe(first.hash);
});

test("the moving body knocks the mannequin away in one piece", async () => {
	const { mannequin } = await runProofScene();

	// A 1.8 m mannequin that merely collapsed could not carry its torso this far.
	expect(mannequin.torsoTravel).toBeGreaterThan(2);
	// No part of a jointed body can be further from the torso than the body is tall.
	expect(mannequin.farthestPartFromTorso).toBeLessThan(1.8);
});

test("the proof scene reproduces the pinned reference hash", async () => {
	const { hash } = await runProofScene();

	expect(hash).toBe(REFERENCE_HASH);
});
