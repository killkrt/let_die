import type Jolt from "../../vendor/jolt/jolt-physics";
import { type JoltModule, loadJolt } from "../physics/jolt";
import { type Pose, rotate } from "../physics/pose";
import { readPose } from "../physics/read-pose";
import { createShape } from "../physics/shapes";
import { hashPhysicsState } from "../physics/state-hash";
import { createPhysics, LAYER_MOVING, LAYER_STATIC } from "../physics/world";
import { createCrowd, type PersonImpact } from "./crowd";
import { listenForImpacts } from "./impacts";
import type { BodyPart, Scenario, SceneObject } from "./scenario";
import { createVehicle, type Vehicle } from "./vehicle";

/** The simulation only ever advances by this fixed step; the speed of time changes how many steps run. */
export const STEPS_PER_SECOND = 120;

/** How much bodies grip what they slide on. */
const FRICTION = 0.6;

/** A body that stays slower than this for half a second is at rest, in metres per second. */
const REST_SPEED = 0.1;

/** The physics of a Scenario's objects and people. */
export interface Simulation {
	/** Game time so far, in steps. */
	readonly steps: number;
	step(): void;
	/** Where each object is now and then each part of each person, in the order of the Scenario. */
	poses(): Pose[];
	strongestImpacts(): PersonImpact[];
	/** Whether every object, and everyone who was struck, has stopped. Someone may still be walking. */
	isAtRest(): boolean;
	hash(): string;
	/** Frees the memory of the physics engine, which the browser does not do by itself. */
	destroy(): void;
}

export async function createSimulation({ objects, people, tuning }: Scenario): Promise<Simulation> {
	const jolt = await loadJolt();
	const physics = createPhysics(jolt);
	const system = physics.GetPhysicsSystem();
	const bodyInterface = system.GetBodyInterface();
	const settings = system.GetPhysicsSettings();
	settings.mPointVelocitySleepThreshold = REST_SPEED;
	system.SetPhysicsSettings(settings);
	const impacts = listenForImpacts(jolt, system);
	const vehicles: Vehicle[] = [];

	const bodies = objects.map((object) => {
		const body = createBody(jolt, system, object);
		const { mass = 0, rolling } = object.movable ?? {};
		bodyInterface.AddBody(body.GetID(), rolling ? jolt.EActivation_Activate : jolt.EActivation_DontActivate);
		if (rolling) vehicles.push(createVehicle(jolt, system, body, { ...rolling, mass }));
		if (object.movable) impacts.declare(body, { mass });
		return body;
	});

	const crowd = createCrowd(jolt, system, impacts, {
		people,
		strikeThreshold: tuning.strikeThreshold,
		friction: FRICTION,
		stepSeconds: 1 / STEPS_PER_SECOND,
	});

	let steps = 0;
	return {
		get steps() {
			return steps;
		},
		step() {
			steps += 1;
			const seconds = steps / STEPS_PER_SECOND;
			for (const vehicle of vehicles) vehicle.beforeStep(seconds);
			crowd.beforeStep(seconds);
			physics.Step(1 / STEPS_PER_SECOND, 1);
			crowd.afterStep();
		},
		poses: () => [...bodies.map(readPose), ...crowd.poses()],
		strongestImpacts: () => crowd.strongestImpacts(),
		isAtRest: () => crowd.isAtRest() && bodies.every((body) => !body.IsActive()),
		hash: () => hashPhysicsState(jolt, system),
		destroy() {
			crowd.destroy();
			for (const vehicle of vehicles) vehicle.destroy();
			jolt.destroy(physics);
			impacts.destroy();
		},
	};
}

function createBody(jolt: JoltModule, system: Jolt.PhysicsSystem, { id, parts, pose, movable }: SceneObject): Jolt.Body {
	const compound = createCompound(jolt, parts);
	const created = compound.Create();
	if (created.HasError()) throw new Error(`Jolt cannot make the shape of ${id}: ${created.GetError().c_str()}`);

	const position = new jolt.RVec3(...pose.position);
	const rotation = new jolt.Quat(...pose.rotation);
	const settings = new jolt.BodyCreationSettings(
		created.Get(),
		position,
		rotation,
		movable ? jolt.EMotionType_Dynamic : jolt.EMotionType_Static,
		movable ? LAYER_MOVING : LAYER_STATIC,
	);
	settings.mFriction = FRICTION;
	if (movable) {
		settings.mOverrideMassProperties = jolt.EOverrideMassProperties_CalculateInertia;
		settings.mMassPropertiesOverride.mMass = movable.mass;
	}
	if (movable?.rolling) {
		settings.mLinearVelocity.Set(...rotate(pose.rotation, [0, 0, movable.rolling.speed]));
		// Nothing slows a vehicle down but what it touches.
		settings.mLinearDamping = 0;
	}

	const body = system.GetBodyInterface().CreateBody(settings);
	for (const temporary of [settings, rotation, position, compound]) jolt.destroy(temporary);
	return body;
}

function createCompound(jolt: JoltModule, parts: readonly BodyPart[]): Jolt.ShapeSettings {
	const compound = new jolt.StaticCompoundShapeSettings();
	for (const { shape, pose } of parts) {
		const position = new jolt.Vec3(...pose.position);
		const rotation = new jolt.Quat(...pose.rotation);
		compound.AddShapeShape(position, rotation, createShape(jolt, shape), 0);
		for (const temporary of [rotation, position]) jolt.destroy(temporary);
	}
	return compound;
}
