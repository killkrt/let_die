import type Jolt from "../../vendor/jolt/jolt-physics";
import type { JoltModule } from "../physics/jolt";
import type { Pose } from "../physics/pose";
import { createShape } from "../physics/shapes";
import { type Joint, MANNEQUIN_PARTS, partIndex, type PartName } from "./mannequin-parts";

export interface RagdollOptions {
	/** Where each part is in the world, in the order of the parts. */
	readonly poses: readonly Pose[];
	readonly createJoint: (joint: Joint, part: PartName) => Jolt.TwoBodyConstraintSettings;
	/** Anything else to set on the body of each part. */
	readonly adjust: (body: Jolt.BodyCreationSettings) => void;
}

/** Describes a mannequin to the physics engine as jointed bodies, one per part, in the order of the parts. */
export function createRagdollSettings(
	jolt: JoltModule,
	{ poses, createJoint, adjust }: RagdollOptions,
): Jolt.RagdollSettings {
	const settings = new jolt.RagdollSettings();
	const skeleton = new jolt.Skeleton();
	settings.mSkeleton = skeleton;
	settings.mParts.resize(MANNEQUIN_PARTS.length);

	MANNEQUIN_PARTS.forEach(({ name, shape, mass, joint }, index) => {
		const jointName = new jolt.JPHString(name, name.length);
		skeleton.AddJoint(jointName, joint ? partIndex(joint.parent) : -1);
		jolt.destroy(jointName);

		const pose = poses[index];
		if (!pose) throw new Error(`The ${name} has no pose`);
		const { position, rotation } = pose;
		const body = settings.mParts.at(index);
		body.SetShape(createShape(jolt, shape));
		body.mPosition.Set(...position);
		body.mRotation.Set(...rotation);
		body.mOverrideMassProperties = jolt.EOverrideMassProperties_CalculateInertia;
		body.mMassPropertiesOverride.mMass = mass;
		adjust(body);
		if (joint) body.mToParent = createJoint(joint, name);
	});

	if (!settings.Stabilize()) throw new Error("Jolt could not stabilise the mannequin");
	settings.DisableParentChildCollisions();
	settings.CalculateBodyIndexToConstraintIndex();
	settings.CalculateConstraintIndexToBodyIdxPair();
	return settings;
}
