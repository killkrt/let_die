import type Jolt from "../../vendor/jolt/jolt-physics";
import type { JoltModule } from "../physics/jolt";
import { readVector } from "../physics/read-pose";
import type { GroundVector } from "./aims";

/** How quickly something shoved slows down, in metres per second squared: about what friction does. */
const DECELERATION = 6;
/** Close enough to the end to stop there, in metres. */
const ARRIVED = 0.005;
/** A change of speed in one step that only a collision can cause, in metres per second. */
const KNOCK = 0.5;

/** Something on its way to a place on the ground. */
export interface Slide {
	/** Prepares the next step. False once it is over, because it got there or because something knocked it off its way. */
	beforeStep(): boolean;
}

/** Shoves a body along level ground so that it slows down evenly and stops exactly at `to`, unless it runs into something. */
export function startSlide(
	jolt: JoltModule,
	system: Jolt.PhysicsSystem,
	body: Jolt.Body,
	{ to, stepSeconds }: { to: GroundVector; stepSeconds: number },
): Slide {
	const bodyInterface = system.GetBodyInterface();
	let given: GroundVector | undefined;

	return {
		beforeStep() {
			const [vx, vy, vz] = readVector(body.GetLinearVelocity());
			if (given && length(vx - given[0], vz - given[1]) > KNOCK) return false;

			const [x, , z] = readVector(body.GetPosition());
			const [dx, dz] = [to[0] - x, to[1] - z];
			const distance = length(dx, dz);
			const hasArrived = distance < ARRIVED;
			// Never so fast that the step would take it past the end.
			const speed = hasArrived ? 0 : Math.min(Math.sqrt(2 * DECELERATION * distance), distance / stepSeconds);
			given = hasArrived ? [0, 0] : [(dx / distance) * speed, (dz / distance) * speed];

			const velocity = new jolt.Vec3(given[0], vy, given[1]);
			bodyInterface.SetLinearVelocity(body.GetID(), velocity);
			jolt.destroy(velocity);
			return !hasArrived;
		},
	};
}

function length(x: number, z: number): number {
	return Math.sqrt(x * x + z * z);
}
