import { type Pose, UNROTATED } from "../physics/pose";
import { MANNEQUIN_PARTS, type PartName } from "./mannequin-parts";

export type Posture = "standing" | "seated";

const SQRT_HALF = Math.sqrt(0.5);
/** Turns a capsule that stands along y so that it lies along z. */
const LYING = [SQRT_HALF, 0, 0, SQRT_HALF] as const;

/** On a seat 0.45 m high, thighs level and forearms resting on a table 0.75 m high. */
const SEATED: Record<PartName, Pose> = {
	pelvis: { position: [0, 0.53, 0], rotation: UNROTATED },
	torso: { position: [0, 0.85, 0], rotation: UNROTATED },
	head: { position: [0, 1.21, 0], rotation: UNROTATED },
	"left upper arm": { position: [-0.25, 0.92, 0], rotation: UNROTATED },
	"left lower arm": { position: [-0.25, 0.79, 0.17], rotation: LYING },
	"right upper arm": { position: [0.25, 0.92, 0], rotation: UNROTATED },
	"right lower arm": { position: [0.25, 0.79, 0.17], rotation: LYING },
	"left upper leg": { position: [-0.09, 0.52, 0.23], rotation: LYING },
	"left lower leg": { position: [-0.09, 0.25, 0.44], rotation: UNROTATED },
	"right upper leg": { position: [0.09, 0.52, 0.23], rotation: LYING },
	"right lower leg": { position: [0.09, 0.25, 0.44], rotation: UNROTATED },
};

const STANDING = Object.fromEntries(
	MANNEQUIN_PARTS.map(({ name, centre }) => [name, { position: centre, rotation: UNROTATED }]),
) as Record<PartName, Pose>;

/** Where each mannequin part is, relative to a person at the origin who faces +z. */
export const POSTURES: Record<Posture, Record<PartName, Pose>> = { standing: STANDING, seated: SEATED };
