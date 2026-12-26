import type { Vector } from "./shapes";

/** A unit quaternion. */
export type Rotation = readonly [x: number, y: number, z: number, w: number];

export interface Pose {
	readonly position: Vector;
	readonly rotation: Rotation;
}

export const UNROTATED: Rotation = [0, 0, 0, 1];
/** The sine and cosine of 45 degrees: what a quarter turn is made of. */
export const SQRT_HALF = Math.sqrt(0.5);

// Poses feed the simulation, so this file may only use + - * / and Math.sqrt (see docs/determinism-check.md).

/** Turns a pose given relative to a parent into one relative to whatever the parent's pose is relative to. */
export function placeIn(parent: Pose, child: Pose): Pose {
	const [x, y, z] = rotate(parent.rotation, child.position);
	const [px, py, pz] = parent.position;
	return {
		position: [px + x, py + y, pz + z],
		rotation: multiply(parent.rotation, child.rotation),
	};
}

function rotate([qx, qy, qz, qw]: Rotation, [x, y, z]: Vector): Vector {
	const tx = 2 * (qy * z - qz * y);
	const ty = 2 * (qz * x - qx * z);
	const tz = 2 * (qx * y - qy * x);
	return [
		x + qw * tx + (qy * tz - qz * ty),
		y + qw * ty + (qz * tx - qx * tz),
		z + qw * tz + (qx * ty - qy * tx),
	];
}

function multiply([ax, ay, az, aw]: Rotation, [bx, by, bz, bw]: Rotation): Rotation {
	return [
		aw * bx + ax * bw + ay * bz - az * by,
		aw * by - ax * bz + ay * bw + az * bx,
		aw * bz + ax * by - ay * bx + az * bw,
		aw * bw - ax * bx - ay * by - az * bz,
	];
}
