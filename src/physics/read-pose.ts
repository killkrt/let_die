import type Jolt from "../../vendor/jolt/jolt-physics";
import type { Pose } from "./pose";
import type { Vector } from "./shapes";

/** Where a body is now. */
export function readPose(body: Jolt.Body): Pose {
	const rotation = body.GetRotation();
	return {
		position: readVector(body.GetPosition()),
		rotation: [rotation.GetX(), rotation.GetY(), rotation.GetZ(), rotation.GetW()],
	};
}

/** Copies a vector out of the engine, which may reuse the memory it is in. */
export function readVector(vector: Jolt.Vec3 | Jolt.RVec3): Vector {
	return [vector.GetX(), vector.GetY(), vector.GetZ()];
}
