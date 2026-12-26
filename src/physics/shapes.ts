import type Jolt from "../../vendor/jolt/jolt-physics";
import type { JoltModule } from "./jolt";

export type Vector = readonly [x: number, y: number, z: number];

/** A plain shape around its own centre. Capsules and cylinders stand along y. */
export type Shape =
	| { readonly kind: "box"; readonly halfExtent: Vector }
	| { readonly kind: "sphere"; readonly radius: number }
	/** `halfHeight` leaves out the round ends. */
	| { readonly kind: "capsule"; readonly halfHeight: number; readonly radius: number }
	| { readonly kind: "cylinder"; readonly halfHeight: number; readonly radius: number };

export const box = (...halfExtent: Vector) => ({ kind: "box", halfExtent }) satisfies Shape;
export const sphere = (radius: number) => ({ kind: "sphere", radius }) satisfies Shape;
export const capsule = (halfHeight: number, radius: number) => ({ kind: "capsule", halfHeight, radius }) satisfies Shape;
export const cylinder = (halfHeight: number, radius: number) => ({ kind: "cylinder", halfHeight, radius }) satisfies Shape;

export function createBox(jolt: JoltModule, halfExtent: Vector): Jolt.Shape {
	const size = new jolt.Vec3(...halfExtent);
	const shape = new jolt.BoxShape(size);
	jolt.destroy(size);
	return shape;
}
