import type Jolt from "../../vendor/jolt/jolt-physics";
import type { JoltModule } from "../physics/jolt";
import { rotate } from "../physics/pose";
import { readPose } from "../physics/read-pose";
import { LAYER_MOVING } from "../physics/world";
import type { GroundVector } from "./aims";
import type { Rolling } from "./scenario";

/** How far the wheels of a vehicle travel up and down, and how stiffly they are sprung. */
const SUSPENSION = { min: 0.1, max: 0.4, frequency: 3, damping: 0.7 };
const SUSPENSION_RADIANS_PER_SECOND = 2 * 3.14159 * SUSPENSION.frequency;
/** How far the spring gives under the vehicle's own weight. */
const SUSPENSION_SAG = 9.81 / (SUSPENSION_RADIANS_PER_SECOND * SUSPENSION_RADIANS_PER_SECOND);

/** What the brakes hold back each wheel with, in newton metres. */
const BRAKE_TORQUE = 1500;

/** How far off its course a vehicle still steers as hard as it can, as the sine of the angle. */
const FULL_STEERING_ERROR = 0.25;

/** What is left of a wheel's spin after each step off the ground. */
const AIRBORNE_SPIN_KEPT = 0.98;

export interface Vehicle {
	/** Prepares the step that ends at this moment of game time. */
	beforeStep(seconds: number): void;
	/** From now on steers until it heads in this direction, a unit vector, and then keeps to it. */
	steerTowards(direction: GroundVector): void;
	destroy(): void;
}

/** Puts a body on sprung wheels with no engine. */
export function createVehicle(
	jolt: JoltModule,
	system: Jolt.PhysicsSystem,
	body: Jolt.Body,
	{ wheels, speed, resistance = 0, brakesAt = Number.POSITIVE_INFINITY, steering = 0, mass }: Rolling & { mass: number },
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
		wheel.mMaxSteerAngle = centre[2] > 0 ? steering : 0;
		wheel.mMaxBrakeTorque = BRAKE_TORQUE;
		settings.mWheels.push_back(wheel);
	}

	const constraint = new jolt.VehicleConstraint(body, settings);
	jolt.destroy(settings);
	constraint.SetVehicleCollisionTester(new jolt.VehicleCollisionTesterCastCylinder(LAYER_MOVING));
	wheels.forEach(({ radius }, index) => constraint.GetWheel(index).SetAngularVelocity(speed / radius));
	system.AddConstraint(constraint);
	const listener = new jolt.VehicleConstraintStepListener(constraint);
	system.AddStepListener(listener);

	const controller = jolt.castObject(constraint.GetController(), jolt.WheeledVehicleController);
	// Rolling resistance is a constant light touch of the brakes, shared by the wheels.
	const brakingForce = wheels.reduce((force, { radius }) => force + BRAKE_TORQUE / radius, 0);
	const coastingBrake = (resistance * mass) / brakingForce;
	let course: GroundVector | undefined;
	return {
		steerTowards(direction) {
			course = direction;
		},
		beforeStep(seconds) {
			if (course) controller.SetRightInput(steeringTowards(course, body));
			controller.SetBrakeInput(seconds >= brakesAt ? 1 : coastingBrake);
			// Without this a wheel left in the air by a crash would spin for ever, and the vehicle would never be at rest.
			for (let index = 0; index < wheels.length; index++) {
				const wheel = constraint.GetWheel(index);
				if (!wheel.HasContact()) wheel.SetAngularVelocity(wheel.GetAngularVelocity() * AIRBORNE_SPIN_KEPT);
			}
		},
		destroy() {
			system.RemoveStepListener(listener);
			jolt.destroy(listener);
			// Also frees the constraint: the world holds the only counted reference to it.
			system.RemoveConstraint(constraint);
		},
	};
}

/** From -1, all the way to the left, to 1, all the way to the right. */
function steeringTowards([x, z]: GroundVector, body: Jolt.Body): number {
	const [headingX, , headingZ] = rotate(readPose(body).rotation, [0, 0, 1]);
	const offCourse = headingX * z - headingZ * x;
	const isFacingAway = headingX * x + headingZ * z < 0;
	if (isFacingAway) return offCourse < 0 ? -1 : 1;
	return Math.min(Math.max(offCourse / FULL_STEERING_ERROR, -1), 1);
}
