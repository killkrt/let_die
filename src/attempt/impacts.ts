import type Jolt from "../../vendor/jolt/jolt-physics";
import type { JoltModule } from "../physics/jolt";
import { readVector } from "../physics/read-pose";
import type { Vector } from "../physics/shapes";

/** What the physics needs to know about something that can take part in an impact. */
export interface Collider {
	/** In kilograms: of the whole thing, when the body is only a part of it. */
	readonly mass: number;
	/** Told how hard it was hit: the change of speed the impact is worth to it, in metres per second. */
	readonly onImpact?: (speedChange: number) => void;
	/**
	 * Whether it only follows its authored motion: whatever touches it passes through, and its own speed
	 * counts for nothing, so that only what runs into it makes an impact.
	 */
	readonly isAuthored?: () => boolean;
}

export interface Impacts {
	/** Bodies nobody declared never move, so they are as good as infinitely heavy. */
	declare(body: Jolt.Body, collider: Collider): void;
	destroy(): void;
}

/** Listens to every contact in the world and measures how hard each one is. */
export function listenForImpacts(jolt: JoltModule, system: Jolt.PhysicsSystem): Impacts {
	const colliders = new Map<number, Collider>();

	const onContact = (pointer1: number, pointer2: number, manifoldPointer: number, settingsPointer: number) => {
		const first = colliders.get(pointer1);
		const second = colliders.get(pointer2);
		// The parts of one person are not a danger to each other.
		if (first === second) return;

		if (first?.onImpact || second?.onImpact) {
			const manifold = jolt.wrapPointer(manifoldPointer, jolt.ContactManifold);
			const speed = closingSpeed(manifold, [
				first?.isAuthored?.() ? undefined : jolt.wrapPointer(pointer1, jolt.Body),
				second?.isAuthored?.() ? undefined : jolt.wrapPointer(pointer2, jolt.Body),
			]);
			if (first) first.onImpact?.(speed * shareOf(first.mass, second));
			if (second) second.onImpact?.(speed * shareOf(second.mass, first));
		}
		if (first?.isAuthored?.() || second?.isAuthored?.()) {
			jolt.wrapPointer(settingsPointer, jolt.ContactSettings).mIsSensor = true;
		}
	};

	const listener = new jolt.ContactListenerJS();
	listener.OnContactValidate = () => jolt.ValidateResult_AcceptAllContactsForThisBodyPair;
	listener.OnContactAdded = onContact;
	listener.OnContactPersisted = onContact;
	listener.OnContactRemoved = () => {};
	system.SetContactListener(listener);

	return {
		declare(body, collider) {
			colliders.set(jolt.getPointer(body), collider);
		},
		destroy: () => jolt.destroy(listener),
	};
}

/** The part of the closing speed that something takes when `other` runs into it: all of it from something much heavier. */
function shareOf(mass: number, other: Collider | undefined): number {
	return other ? other.mass / (other.mass + mass) : 1;
}

/**
 * How fast two bodies come together where they touch, straight into each other; 0 when they part.
 * One left out counts as standing still.
 */
function closingSpeed(
	manifold: Jolt.ContactManifold,
	[first, second]: readonly [Jolt.Body | undefined, Jolt.Body | undefined],
): number {
	const normal = readVector(manifold.mWorldSpaceNormal);
	const point = readVector(manifold.GetWorldSpaceContactPointOn1(0));
	const towardsSecond = (body: Jolt.Body | undefined) => (body ? dot(velocityAt(body, point), normal) : 0);
	return Math.max(towardsSecond(first) - towardsSecond(second), 0);
}

function velocityAt(body: Jolt.Body, point: Vector): Vector {
	const [vx, vy, vz] = readVector(body.GetLinearVelocity());
	const [wx, wy, wz] = readVector(body.GetAngularVelocity());
	const centre = readVector(body.GetCenterOfMassPosition());
	const [rx, ry, rz] = [point[0] - centre[0], point[1] - centre[1], point[2] - centre[2]];
	return [vx + wy * rz - wz * ry, vy + wz * rx - wx * rz, vz + wx * ry - wy * rx];
}

function dot(a: Vector, b: Vector): number {
	return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}
