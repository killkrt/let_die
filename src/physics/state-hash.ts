import type Jolt from "../../vendor/jolt/jolt-physics";
import type { JoltModule } from "./jolt";

const FNV_OFFSET_BASIS = 0xcbf29ce484222325n;
const FNV_PRIME = 0x100000001b3n;

/** FNV-1a, 64 bit, over everything Jolt saves about the world: bodies, contacts and constraints. */
export function hashPhysicsState(jolt: JoltModule, system: Jolt.PhysicsSystem): string {
	let hash = FNV_OFFSET_BASIS;

	const recorder = new jolt.StateRecorderJS();
	recorder.WriteBytes = (data: number, byteCount: number) => {
		for (const byte of jolt.HEAPU8.subarray(data, data + byteCount)) {
			hash = BigInt.asUintN(64, (hash ^ BigInt(byte)) * FNV_PRIME);
		}
	};
	recorder.ReadBytes = () => {
		throw new Error("This recorder only writes");
	};
	recorder.IsEOF = () => false;
	recorder.IsFailed = () => false;

	system.SaveState(recorder);
	jolt.destroy(recorder);

	return hash.toString(16).padStart(16, "0");
}
