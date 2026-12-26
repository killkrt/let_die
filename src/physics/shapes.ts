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

/** How much Jolt rounds the edges of boxes and cylinders, in metres. Thin shapes get less. */
const EDGE_RADIUS = 0.05;

export function createShape(jolt: JoltModule, shape: Shape): Jolt.Shape {
	switch (shape.kind) {
		case "box": {
			const size = new jolt.Vec3(...shape.halfExtent);
			const created = new jolt.BoxShape(size, Math.min(EDGE_RADIUS, ...shape.halfExtent));
			jolt.destroy(size);
			return created;
		}
		case "sphere":
			return new jolt.SphereShape(shape.radius);
		case "capsule":
			return new jolt.CapsuleShape(shape.halfHeight, shape.radius);
		case "cylinder":
			return new jolt.CylinderShape(shape.halfHeight, shape.radius, Math.min(EDGE_RADIUS, shape.halfHeight, shape.radius));
	}
}
