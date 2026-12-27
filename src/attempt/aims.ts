import { SQRT_HALF } from "../physics/pose";
import type { Action } from "./scenario";

/** A point or a direction on the ground. */
export type GroundVector = readonly [x: number, z: number];

/** What the player chose for an Action: which way, or where. */
export type Aim =
	| { readonly kind: "direction"; readonly towards: GroundVector }
	| { readonly kind: "position"; readonly at: GroundVector };

export const AIM_KINDS: Record<Action["kind"], Aim["kind"]> = { swerve: "direction", roll: "direction", push: "position" };

// Aims feed the simulation, so this file may only use the operations that are exact everywhere (see docs/determinism-check.md).

/** The distance between positions that can be aimed at, in metres: a power of 2, so that rounding to it is exact. */
const POSITION_GRID = 0.125;

/** Every direction that can be aimed at, as unit vectors: 64 of them, 5.6 degrees apart. */
const DIRECTIONS: readonly GroundVector[] = halveAngles(halveAngles(halveAngles(eightDirections())));

/**
 * The aim an Action really gets when the player chooses this one: the nearest it allows, on the grid.
 * Snapping it again changes nothing. Undefined for a kind of aim the Action does not take.
 */
export function snapAim(action: Action, aim: Aim): Aim | undefined {
	if (aim.kind !== AIM_KINDS[action.kind]) return undefined;
	if (aim.kind === "direction") return { kind: "direction", towards: nearestDirection(aim.towards) };
	if (action.kind !== "push") return undefined;
	const { min, max } = action.area;
	return { kind: "position", at: [snapWithin(aim.at[0], min[0], max[0]), snapWithin(aim.at[1], min[1], max[1])] };
}

/** The limits must be on the grid themselves. */
function snapWithin(value: number, min: number, max: number): number {
	return Math.min(Math.max(Math.round(value / POSITION_GRID) * POSITION_GRID, min), max);
}

function nearestDirection([x, z]: GroundVector): GroundVector {
	const alignment = (direction: GroundVector) => direction[0] * x + direction[1] * z;
	return DIRECTIONS.reduce((best, direction) => (alignment(direction) > alignment(best) ? direction : best));
}

function eightDirections(): GroundVector[] {
	const [one, half] = [1, SQRT_HALF];
	return [[one, 0], [half, half], [0, one], [-half, half], [-one, 0], [-half, -half], [0, -one], [half, -half]];
}

/** Adds the direction halfway between each one and the next. */
function halveAngles(directions: readonly GroundVector[]): GroundVector[] {
	return directions.flatMap((direction, index) => {
		const next = directions[(index + 1) % directions.length] ?? direction;
		const [x, z] = [direction[0] + next[0], direction[1] + next[1]];
		const length = Math.sqrt(x * x + z * z);
		return [direction, [x / length, z / length]];
	});
}
