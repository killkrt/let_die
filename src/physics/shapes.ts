import type Jolt from "../../vendor/jolt/jolt-physics";
import type { JoltModule } from "./jolt";

export type Vector = readonly [x: number, y: number, z: number];

export function createBox(jolt: JoltModule, halfExtent: Vector): Jolt.Shape {
	const size = new jolt.Vec3(...halfExtent);
	const shape = new jolt.BoxShape(size);
	jolt.destroy(size);
	return shape;
}
