import type { InputLog } from "../attempt/attempt";

/**
 * The Attempt at the crossroads every device must reproduce. It uses everything the physics is made of: the bins hit a
 * person, the barrier slides into place, and the car steers, hits the barrier and then the truck.
 */
export const REFERENCE_LOG: InputLog = {
	actions: [
		{ step: 60, object: "bin 1", aim: { kind: "direction", towards: [-1, 0] } },
		{ step: 120, object: "roadworks barrier", aim: { kind: "position", at: [0.75, -13] } },
		{ step: 228, object: "car", aim: { kind: "direction", towards: [0, -1] } },
	],
	release: 300,
};

/**
 * The hash of the physics state when that Attempt ends. Changing it means the physics result changed: update it only
 * on purpose (see docs/determinism-check.md), never just to make a test pass.
 */
export const REFERENCE_HASH = "416e345088e9eed8";
