import type Jolt from "../../vendor/jolt/jolt-physics";
import type { JoltModule } from "../physics/jolt";
import { type Joint, MANNEQUIN_PARTS, partIndex } from "../people/mannequin-parts";
import { createRagdollSettings } from "../people/ragdoll";
import { UNROTATED } from "../physics/pose";
import type { Vector } from "../physics/shapes";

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
	const settings = createRagdollSettings(jolt, {
		poses: MANNEQUIN_PARTS.map(({ centre }) => ({ position: offset(feet, centre), rotation: UNROTATED })),
		createJoint: (joint) => createJoint(jolt, feet, joint),
		adjust: (body) => {
			body.mMotionType = jolt.EMotionType_Dynamic;
			body.mObjectLayer = layer;
		},
	});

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

/** Leaves out which way the limb folds: that would change the pinned reference hash. */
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
