import type Jolt from "../../vendor/jolt/jolt-physics";
import { type JoltModule, loadJolt } from "../physics/jolt";
import { type Pose, rotate } from "../physics/pose";
import { createShape } from "../physics/shapes";
import { hashPhysicsState } from "../physics/state-hash";
import { createPhysics, LAYER_MOVING, LAYER_STATIC } from "../physics/world";
import type { BodyPart, Rolling, SceneObject } from "./scenario";

/** The simulation only ever advances by this fixed step; the speed of time changes how many steps run. */
export const STEPS_PER_SECOND = 120;

/** How far the wheels of a vehicle travel up and down, and how stiffly they are sprung. */
const SUSPENSION = { min: 0.1, max: 0.4, frequency: 3, damping: 0.7 };
const SUSPENSION_RADIANS_PER_SECOND = 2 * 3.14159 * SUSPENSION.frequency;
/** How far the spring gives under the vehicle's own weight. */
const SUSPENSION_SAG = 9.81 / (SUSPENSION_RADIANS_PER_SECOND * SUSPENSION_RADIANS_PER_SECOND);

/** The physics of a Scenario's objects. */
export interface Simulation {
	step(): void;
	/** Where each object is now, in the order they were given. */
	poses(): Pose[];
	hash(): string;
	/** Frees the memory of the physics engine, which the browser does not do by itself. */
	destroy(): void;
}

export async function createSimulation(objects: readonly SceneObject[]): Promise<Simulation> {
	const jolt = await loadJolt();
	const physics = createPhysics(jolt);
	const system = physics.GetPhysicsSystem();
	const bodyInterface = system.GetBodyInterface();
	const vehicles: Vehicle[] = [];

	const bodies = objects.map((object) => {
		const body = createBody(jolt, system, object);
		const rolling = object.movable?.rolling;
		bodyInterface.AddBody(body.GetID(), rolling ? jolt.EActivation_Activate : jolt.EActivation_DontActivate);
		if (rolling) vehicles.push(createVehicle(jolt, system, body, rolling));
		return body;
	});

	return {
		step: () => physics.Step(1 / STEPS_PER_SECOND, 1),
		poses: () => bodies.map(readPose),
		hash: () => hashPhysicsState(jolt, system),
		destroy() {
			for (const vehicle of vehicles) vehicle.destroy();
			jolt.destroy(physics);
		},
	};
}

function readPose(body: Jolt.Body): Pose {
	const position = body.GetPosition();
	const rotation = body.GetRotation();
	return {
		position: [position.GetX(), position.GetY(), position.GetZ()],
		rotation: [rotation.GetX(), rotation.GetY(), rotation.GetZ(), rotation.GetW()],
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

interface Vehicle {
	destroy(): void;
}

/** Puts a body on sprung wheels with no engine and no brakes. */
function createVehicle(
	jolt: JoltModule,
	system: Jolt.PhysicsSystem,
	body: Jolt.Body,
	{ wheels, speed }: Rolling,
): Vehicle {
	const settings = new jolt.VehicleConstraintSettings();
	settings.mController = new jolt.WheeledVehicleControllerSettings();
	for (const { centre, radius, halfWidth } of wheels) {
		const wheel = new jolt.WheelSettingsWV();
		// The spring starts just as compressed as the weight on it needs, so that the vehicle neither sinks nor hops.
		wheel.mPosition.Set(centre[0], centre[1] + SUSPENSION.max - SUSPENSION_SAG, centre[2]);
		wheel.mSuspensionMinLength = SUSPENSION.min;
		wheel.mSuspensionMaxLength = SUSPENSION.max;
		wheel.mSuspensionSpring.mFrequency = SUSPENSION.frequency;
		wheel.mSuspensionSpring.mDamping = SUSPENSION.damping;
		wheel.mRadius = radius;
		wheel.mWidth = 2 * halfWidth;
		wheel.mAngularDamping = 0;
		wheel.mMaxSteerAngle = 0;
		settings.mWheels.push_back(wheel);
	}

	const constraint = new jolt.VehicleConstraint(body, settings);
	jolt.destroy(settings);
	constraint.SetVehicleCollisionTester(new jolt.VehicleCollisionTesterCastCylinder(LAYER_MOVING));
	wheels.forEach(({ radius }, index) => constraint.GetWheel(index).SetAngularVelocity(speed / radius));
	system.AddConstraint(constraint);
	const listener = new jolt.VehicleConstraintStepListener(constraint);
	system.AddStepListener(listener);

	return {
		destroy() {
			system.RemoveStepListener(listener);
			jolt.destroy(listener);
			// Also frees the constraint: the world holds the only counted reference to it.
			system.RemoveConstraint(constraint);
		},
	};
}
