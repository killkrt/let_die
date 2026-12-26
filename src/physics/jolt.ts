import initJolt from "../../vendor/jolt/jolt-physics";

export type JoltModule = Awaited<ReturnType<typeof initJolt>>;

let loading: Promise<JoltModule> | undefined;

/** Loads our own deterministic Jolt build (ADR 0001), once per page or process. */
export function loadJolt(): Promise<JoltModule> {
	loading ??= initJolt();
	return loading;
}
