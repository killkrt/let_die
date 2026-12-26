import type Jolt from "../../vendor/jolt/jolt-physics";
import type { JoltModule } from "../physics/jolt";
import { createBox, type Vector } from "../physics/shapes";

type PartName =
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

interface Joint {
	readonly parent: PartName;
	readonly at: Vector;
	/** How far the limb swings from its rest direction, in radians. */
	readonly swing: number;
	/** How far the limb turns around its own length, in radians. */
	readonly twist: number;
}

interface Part {
	readonly name: PartName;
	readonly mass: number;
	readonly centre: Vector;
	readonly shape: (jolt: JoltModule) => Jolt.Shape;
	readonly joint?: Joint;
}

const box = (...halfExtent: Vector) => (jolt: JoltModule): Jolt.Shape => createBox(jolt, halfExtent);
const capsule = (halfHeight: number, radius: number) => (jolt: JoltModule): Jolt.Shape =>
	new jolt.CapsuleShape(halfHeight, radius);
const sphere = (radius: number) => (jolt: JoltModule): Jolt.Shape => new jolt.SphereShape(radius);

/** A 1.8 m person standing at the origin, arms down. Parents come before their children. */
const PARTS: readonly Part[] = [
	{ name: "pelvis", mass: 12, centre: [0, 1, 0], shape: box(0.16, 0.08, 0.1) },
	{ name: "torso", mass: 30, centre: [0, 1.32, 0], shape: box(0.18, 0.24, 0.11), joint: { parent: "pelvis", at: [0, 1.08, 0], swing: 0.4, twist: 0.4 } },
	{ name: "head", mass: 5, centre: [0, 1.68, 0], shape: sphere(0.12), joint: { parent: "torso", at: [0, 1.56, 0], swing: 0.6, twist: 0.8 } },
	{ name: "left upper arm", mass: 2.5, centre: [-0.25, 1.36, 0], shape: capsule(0.11, 0.05), joint: { parent: "torso", at: [-0.25, 1.52, 0], swing: 1.5, twist: 0.8 } },
	{ name: "left lower arm", mass: 2, centre: [-0.25, 1.03, 0], shape: capsule(0.12, 0.045), joint: { parent: "left upper arm", at: [-0.25, 1.2, 0], swing: 1.2, twist: 0.3 } },
	{ name: "right upper arm", mass: 2.5, centre: [0.25, 1.36, 0], shape: capsule(0.11, 0.05), joint: { parent: "torso", at: [0.25, 1.52, 0], swing: 1.5, twist: 0.8 } },
	{ name: "right lower arm", mass: 2, centre: [0.25, 1.03, 0], shape: capsule(0.12, 0.045), joint: { parent: "right upper arm", at: [0.25, 1.2, 0], swing: 1.2, twist: 0.3 } },
	{ name: "left upper leg", mass: 7, centre: [-0.09, 0.7, 0], shape: capsule(0.15, 0.07), joint: { parent: "pelvis", at: [-0.09, 0.92, 0], swing: 1, twist: 0.3 } },
	{ name: "left lower leg", mass: 4, centre: [-0.09, 0.25, 0], shape: capsule(0.17, 0.06), joint: { parent: "left upper leg", at: [-0.09, 0.48, 0], swing: 1, twist: 0.1 } },
	{ name: "right upper leg", mass: 7, centre: [0.09, 0.7, 0], shape: capsule(0.15, 0.07), joint: { parent: "pelvis", at: [0.09, 0.92, 0], swing: 1, twist: 0.3 } },
	{ name: "right lower leg", mass: 4, centre: [0.09, 0.25, 0], shape: capsule(0.17, 0.06), joint: { parent: "right upper leg", at: [0.09, 0.48, 0], swing: 1, twist: 0.1 } },
];

function partIndex(name: PartName): number {
	return PARTS.findIndex((part) => part.name === name);
}

const TORSO = partIndex("torso");

export interface MannequinReport {
	/** Metres between the torso's first and current position. */
	readonly torsoTravel: number;
	/** Metres between the torso and the part farthest from it. */
	readonly farthestPartFromTorso: number;
}

export interface Mannequin {
	report(): MannequinReport;
	destroy(): void;
}

/** Adds a mannequin to the world as a ragdoll: loose from the first step, with limits on every joint. */
export function createMannequin(
	jolt: JoltModule,
	system: Jolt.PhysicsSystem,
	{ feet, layer }: { feet: Vector; layer: number },
): Mannequin {
	const settings = new jolt.RagdollSettings();
	const skeleton = new jolt.Skeleton();
	settings.mSkeleton = skeleton;
	settings.mParts.resize(PARTS.length);

	PARTS.forEach((part, index) => {
		const name = new jolt.JPHString(part.name, part.name.length);
		skeleton.AddJoint(name, part.joint ? partIndex(part.joint.parent) : -1);
		jolt.destroy(name);

		const body = settings.mParts.at(index);
		body.SetShape(part.shape(jolt));
		body.mPosition.Set(...offset(feet, part.centre));
		body.mMotionType = jolt.EMotionType_Dynamic;
		body.mObjectLayer = layer;
		body.mOverrideMassProperties = jolt.EOverrideMassProperties_CalculateInertia;
		body.mMassPropertiesOverride.mMass = part.mass;
		if (part.joint) body.mToParent = createJoint(jolt, feet, part.joint);
	});

	if (!settings.Stabilize()) throw new Error("Jolt could not stabilise the mannequin");
	settings.DisableParentChildCollisions();
	settings.CalculateBodyIndexToConstraintIndex();
	settings.CalculateConstraintIndexToBodyIdxPair();

	const ragdoll = settings.CreateRagdoll(0, 0, system);
	ragdoll.AddToPhysicsSystem(jolt.EActivation_Activate);

	const partCentre = (index: number): Vector => {
		const centre = system.GetBodyInterface().GetPosition(ragdoll.GetBodyID(index));
		return [centre.GetX(), centre.GetY(), centre.GetZ()];
	};
	const torsoStart = partCentre(TORSO);

	return {
		report() {
			const torso = partCentre(TORSO);
			return {
				torsoTravel: distance(torsoStart, torso),
				farthestPartFromTorso: Math.max(...PARTS.map((_, index) => distance(torso, partCentre(index)))),
			};
		},
		destroy() {
			ragdoll.RemoveFromPhysicsSystem();
			// Also frees the settings: the ragdoll holds the only counted reference to them.
			jolt.destroy(ragdoll);
		},
	};
}

function createJoint(jolt: JoltModule, feet: Vector, joint: Joint): Jolt.TwoBodyConstraintSettings {
	const settings = new jolt.SwingTwistConstraintSettings();
	settings.mSpace = jolt.EConstraintSpace_WorldSpace;
	settings.mPosition1.Set(...offset(feet, joint.at));
	settings.mPosition2.Set(...offset(feet, joint.at));
	for (const axis of [settings.mTwistAxis1, settings.mTwistAxis2]) axis.Set(0, -1, 0);
	for (const axis of [settings.mPlaneAxis1, settings.mPlaneAxis2]) axis.Set(1, 0, 0);
	settings.mNormalHalfConeAngle = joint.swing;
	settings.mPlaneHalfConeAngle = joint.swing;
	settings.mTwistMinAngle = -joint.twist;
	settings.mTwistMaxAngle = joint.twist;
	return settings;
}

function offset(origin: Vector, by: Vector): [number, number, number] {
	return [origin[0] + by[0], origin[1] + by[1], origin[2] + by[2]];
}

function distance(a: Vector, b: Vector): number {
	return Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);
}
