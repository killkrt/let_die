import { type Rotation, SQRT_HALF } from "../physics/pose";
import { cylinder } from "../physics/shapes";
import type { BodyPart, Wheel } from "./scenario";

/** Lays a cylinder along x, as the wheel of something that faces z. */
export const AXLE: Rotation = [0, 0, SQRT_HALF, SQRT_HALF];

/** What a wheel looks like. */
export function wheelPart({ centre, radius, halfWidth }: Wheel): BodyPart {
	return { shape: cylinder(halfWidth, radius), material: "rubber", pose: { position: centre, rotation: AXLE } };
}
