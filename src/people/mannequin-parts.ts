import { box, capsule, type Shape, sphere, type Vector } from "../physics/shapes";

export type PartName =
	| "pelvis"
	| "torso"
	| "head"
	| "left upper arm"
	| "left lower arm"
	| "right upper arm"
	| "right lower arm"
	| "left upper leg"
	| "left lower leg"
	| "right upper leg"
	| "right lower leg";

/** The shapes a mannequin is made of. */
export type MannequinShape = Exclude<Shape, { kind: "cylinder" }>;

export interface Fold {
	readonly towards: "front" | "back";
	/** How far the limb swings to the sides, in radians. */
	readonly sideways: number;
}

const HIP: Fold = { towards: "front", sideways: 0.4 };
const KNEE: Fold = { towards: "back", sideways: 0.1 };
const ELBOW: Fold = { towards: "front", sideways: 0.1 };

export interface Joint {
	readonly parent: PartName;
	readonly at: Vector;
	/** How far the limb swings from its rest direction, in radians. */
	readonly swing: number;
	/** How far the limb turns around its own length, in radians. */
	readonly twist: number;
	/** The way the limb folds: its swing is centred halfway to a right angle. */
	readonly fold?: Fold;
}

interface MannequinPart {
	readonly name: PartName;
	readonly mass: number;
	readonly centre: Vector;
	readonly shape: MannequinShape;
	readonly joint?: Joint;
}

/** A 1.8 m person standing at the origin and facing +z, arms down. Parents come before their children. */
export const MANNEQUIN_PARTS: readonly MannequinPart[] = [
	{ name: "pelvis", mass: 12, centre: [0, 1, 0], shape: box(0.16, 0.08, 0.1) },
	{ name: "torso", mass: 30, centre: [0, 1.32, 0], shape: box(0.18, 0.24, 0.11), joint: { parent: "pelvis", at: [0, 1.08, 0], swing: 0.4, twist: 0.4 } },
	{ name: "head", mass: 5, centre: [0, 1.68, 0], shape: sphere(0.12), joint: { parent: "torso", at: [0, 1.56, 0], swing: 0.6, twist: 0.8 } },
	{ name: "left upper arm", mass: 2.5, centre: [-0.25, 1.36, 0], shape: capsule(0.11, 0.05), joint: { parent: "torso", at: [-0.25, 1.52, 0], swing: 1.5, twist: 0.8 } },
	{ name: "left lower arm", mass: 2, centre: [-0.25, 1.03, 0], shape: capsule(0.12, 0.045), joint: { parent: "left upper arm", at: [-0.25, 1.2, 0], swing: 1.2, twist: 0.3, fold: ELBOW } },
	{ name: "right upper arm", mass: 2.5, centre: [0.25, 1.36, 0], shape: capsule(0.11, 0.05), joint: { parent: "torso", at: [0.25, 1.52, 0], swing: 1.5, twist: 0.8 } },
	{ name: "right lower arm", mass: 2, centre: [0.25, 1.03, 0], shape: capsule(0.12, 0.045), joint: { parent: "right upper arm", at: [0.25, 1.2, 0], swing: 1.2, twist: 0.3, fold: ELBOW } },
	{ name: "left upper leg", mass: 7, centre: [-0.09, 0.7, 0], shape: capsule(0.15, 0.07), joint: { parent: "pelvis", at: [-0.09, 0.92, 0], swing: 1, twist: 0.3, fold: HIP } },
	{ name: "left lower leg", mass: 4, centre: [-0.09, 0.25, 0], shape: capsule(0.17, 0.06), joint: { parent: "left upper leg", at: [-0.09, 0.48, 0], swing: 1, twist: 0.1, fold: KNEE } },
	{ name: "right upper leg", mass: 7, centre: [0.09, 0.7, 0], shape: capsule(0.15, 0.07), joint: { parent: "pelvis", at: [0.09, 0.92, 0], swing: 1, twist: 0.3, fold: HIP } },
	{ name: "right lower leg", mass: 4, centre: [0.09, 0.25, 0], shape: capsule(0.17, 0.06), joint: { parent: "right upper leg", at: [0.09, 0.48, 0], swing: 1, twist: 0.1, fold: KNEE } },
];

export function partNamed(name: PartName): MannequinPart {
	const part = MANNEQUIN_PARTS[partIndex(name)];
	if (!part) throw new Error(`A mannequin has no ${name}`);
	return part;
}

export function partIndex(name: PartName): number {
	return MANNEQUIN_PARTS.findIndex((part) => part.name === name);
}
