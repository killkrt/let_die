import type Jolt from "../../vendor/jolt/jolt-physics";
import { type Joint, MANNEQUIN_PARTS, type PartName, partNamed } from "../people/mannequin-parts";
import { POSTURES } from "../people/postures";
import { createRagdollSettings } from "../people/ragdoll";
import type { JoltModule } from "../physics/jolt";
import { placeIn, type Pose, SQRT_HALF, UNROTATED } from "../physics/pose";
import { readPose } from "../physics/read-pose";
import type { Vector } from "../physics/shapes";
import { LAYER_MOVING } from "../physics/world";
import type { Impacts } from "./impacts";
import type { Person } from "./scenario";

const PERSON_MASS = MANNEQUIN_PARTS.reduce((total, { mass }) => total + mass, 0);

/** What keeps a struck body from flopping and rolling for ever: friction in the joints, in newton metres, and drag on spin. */
const SETTLING = { jointFriction: 5, angularDamping: 0.5 };

export interface PersonImpact {
	/** The person's id. */
	readonly person: string;
	/** The strongest impact they have taken so far, as a change of speed in metres per second. */
	readonly impact: number;
}

/** The people of a Scenario, in the physics. */
export interface Crowd {
	/** Prepares the step that ends at this moment of game time. */
	beforeStep(seconds: number): void;
	/** Lets go of whoever was struck during the step. */
	afterStep(): void;
	/** Where each part of each person is, in the order of the people and then of the parts. */
	poses(): Pose[];
	strongestImpacts(): PersonImpact[];
	/** Whether everyone who was struck has come to rest. The others only follow their authored motion. */
	isAtRest(): boolean;
	destroy(): void;
}

export interface CrowdOptions {
	readonly people: readonly Person[];
	/** The impact that turns a person into a thrown body, in metres per second. */
	readonly strikeThreshold: number;
	readonly friction: number;
	readonly stepSeconds: number;
}

/**
 * Until struck a person follows their authored motion exactly, whatever touches them, and pushes nothing. From then on they are a body like any other.
 */
export function createCrowd(
	jolt: JoltModule,
	system: Jolt.PhysicsSystem,
	impacts: Impacts,
	{ people, strikeThreshold, friction, stepSeconds }: CrowdOptions,
): Crowd {
	const members = people.map((person, index) => {
		const authored = authoredPoses(person, 0);
		const ragdoll = createRagdoll(jolt, system, { poses: authored, group: index, friction });
		const bodies = MANNEQUIN_PARTS.map((_, part) =>
			system.GetBodyLockInterfaceNoLock().TryGetBody(ragdoll.GetBodyID(part)),
		);
		const member = { person, ragdoll, bodies, authored, strongestImpact: 0, isStruck: false };
		const collider = {
			mass: PERSON_MASS,
			onImpact: (speedChange: number) => {
				member.strongestImpact = Math.max(member.strongestImpact, speedChange);
			},
			isAuthored: () => !member.isStruck,
		};
		for (const body of bodies) impacts.declare(body, collider);
		return member;
	});

	return {
		beforeStep(seconds) {
			for (const member of members) {
				if (member.isStruck || !member.person.walk) continue;
				member.authored = authoredPoses(member.person, seconds);
				member.authored.forEach(({ position, rotation }, part) => {
					const to = new jolt.RVec3(...position);
					const turned = new jolt.Quat(...rotation);
					// Through the interface, which also wakes the body: asleep it would stay behind.
					system.GetBodyInterface().MoveKinematic(member.ragdoll.GetBodyID(part), to, turned, stepSeconds);
					for (const temporary of [to, turned]) jolt.destroy(temporary);
				});
			}
		},
		afterStep() {
			for (const member of members) {
				if (member.isStruck || member.strongestImpact < strikeThreshold) continue;
				member.isStruck = true;
				for (const body of member.bodies) {
					system
						.GetBodyInterface()
						.SetMotionType(body.GetID(), jolt.EMotionType_Dynamic, jolt.EActivation_Activate);
				}
			}
		},
		poses: () => members.flatMap(({ isStruck, authored, bodies }) => (isStruck ? bodies.map(readPose) : authored)),
		strongestImpacts: () => members.map(({ person, strongestImpact }) => ({ person: person.id, impact: strongestImpact })),
		isAtRest: () => members.every(({ isStruck, ragdoll }) => !isStruck || !ragdoll.IsActive()),
		destroy() {
			for (const { ragdoll } of members) {
				ragdoll.RemoveFromPhysicsSystem();
				// Also frees its settings: the ragdoll holds the only counted reference to them.
				jolt.destroy(ragdoll);
			}
		},
	};
}

function authoredPoses({ pose, posture, walk }: Person, seconds: number): Pose[] {
	const ahead = walk ? Math.min(walk.speed * seconds, walk.distance) : 0;
	const feet = placeIn(pose, { position: [0, 0, ahead], rotation: UNROTATED });
	return MANNEQUIN_PARTS.map(({ name }) => placeIn(feet, POSTURES[posture][name]));
}

function createRagdoll(
	jolt: JoltModule,
	system: Jolt.PhysicsSystem,
	{ poses, group, friction }: { poses: readonly Pose[]; group: number; friction: number },
): Jolt.Ragdoll {
	const settings = createRagdollSettings(jolt, {
		poses,
		createJoint: (joint, part) => createJoint(jolt, joint, part),
		adjust: (body) => {
			body.mMotionType = jolt.EMotionType_Kinematic;
			body.mAllowDynamicOrKinematic = true;
			body.mObjectLayer = LAYER_MOVING;
			body.mFriction = friction;
			body.mAngularDamping = SETTLING.angularDamping;
		},
	});
	const ragdoll = settings.CreateRagdoll(group, 0, system);
	ragdoll.AddToPhysicsSystem(jolt.EActivation_DontActivate);
	return ragdoll;
}

/** Ties a limb to its parent the way it is on a person who stands, whatever their posture now. */
function createJoint(jolt: JoltModule, joint: Joint, part: PartName): Jolt.TwoBodyConstraintSettings {
	const settings = new jolt.SwingTwistConstraintSettings();
	settings.mSpace = jolt.EConstraintSpace_LocalToBodyCOM;
	settings.mPosition1.Set(...between(partNamed(joint.parent).centre, joint.at));
	settings.mPosition2.Set(...between(partNamed(part).centre, joint.at));
	settings.mTwistAxis1.Set(...swingCentre(joint));
	settings.mTwistAxis2.Set(0, -1, 0);
	for (const axis of [settings.mPlaneAxis1, settings.mPlaneAxis2]) axis.Set(1, 0, 0);
	settings.mNormalHalfConeAngle = joint.swing;
	settings.mPlaneHalfConeAngle = joint.fold?.sideways ?? joint.swing;
	settings.mTwistMinAngle = -joint.twist;
	settings.mTwistMaxAngle = joint.twist;
	settings.mMaxFrictionTorque = SETTLING.jointFriction;
	return settings;
}

function swingCentre({ fold }: Joint): Vector {
	if (!fold) return [0, -1, 0];
	return [0, -SQRT_HALF, fold.towards === "front" ? SQRT_HALF : -SQRT_HALF];
}

function between(from: Vector, to: Vector): [number, number, number] {
	return [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
}
