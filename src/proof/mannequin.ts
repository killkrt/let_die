import type Jolt from "../../vendor/jolt/jolt-physics";
import type { JoltModule } from "../physics/jolt";
import { type Joint, MANNEQUIN_PARTS, type MannequinShape, type PartName } from "../people/mannequin-parts";
import { createBox, type Vector } from "../physics/shapes";

function partIndex(name: PartName): number {
	return MANNEQUIN_PARTS.findIndex((part) => part.name === name);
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
	settings.mParts.resize(MANNEQUIN_PARTS.length);

	MANNEQUIN_PARTS.forEach((part, index) => {
		const name = new jolt.JPHString(part.name, part.name.length);
		skeleton.AddJoint(name, part.joint ? partIndex(part.joint.parent) : -1);
		jolt.destroy(name);

		const body = settings.mParts.at(index);
		body.SetShape(createShape(jolt, part.shape));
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
				farthestPartFromTorso: Math.max(...MANNEQUIN_PARTS.map((_, index) => distance(torso, partCentre(index)))),
			};
		},
		destroy() {
			ragdoll.RemoveFromPhysicsSystem();
			// Also frees the settings: the ragdoll holds the only counted reference to them.
			jolt.destroy(ragdoll);
		},
	};
}

function createShape(jolt: JoltModule, shape: MannequinShape): Jolt.Shape {
	switch (shape.kind) {
		case "box":
			return createBox(jolt, shape.halfExtent);
		case "sphere":
			return new jolt.SphereShape(shape.radius);
		case "capsule":
			return new jolt.CapsuleShape(shape.halfHeight, shape.radius);
	}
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
