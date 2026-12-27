import { MathUtils, type Matrix4, Vector3 } from "three";
import type { CameraSettings, OrbitView, Range } from "../attempt/scenario";
import type { Shape, Vector } from "../physics/shapes";

/** A shape the camera must keep away from, where it is now. */
export interface Obstacle {
	readonly shape: Shape;
	readonly toLocal: Matrix4;
	readonly isPerson: boolean;
}

/** How finely to look for a free elevation, in degrees. */
const ELEVATION_STEP = 0.5;
const REFINEMENTS = 6;

/**
 * The camera's place around the Scenario, always within its limits. When a move would take it into
 * something, it rises over it.
 */
export class OrbitCamera {
	readonly #settings: CameraSettings;
	readonly #obstacles: () => readonly Obstacle[];
	#view: OrbitView;
	#target: Vector3;

	constructor(settings: CameraSettings, obstacles: () => readonly Obstacle[]) {
		this.#settings = settings;
		this.#obstacles = obstacles;
		this.#view = settings.openingView;
		this.#target = new Vector3(...settings.target);
	}

	get position(): Vector3 {
		return positionAt(this.#view, this.#target);
	}

	/** The point the camera looks at. */
	get target(): Vector3 {
		return this.#target.clone();
	}

	returnToOpeningView(): void {
		this.#view = this.#settings.openingView;
		this.#target = new Vector3(...this.#settings.target);
	}

	/** Turns around the Scenario by angles in degrees. */
	orbit(azimuth: number, elevation: number): void {
		const wanted = {
			...this.#view,
			azimuth: (this.#view.azimuth + azimuth) % 360,
			elevation: this.#view.elevation + elevation,
		};
		this.#moveTo(wanted, this.#target);
	}

	/** Multiplies the distance from the Scenario, keeping `around` at the same place on the screen while the limits allow. */
	zoom(factor: number, around: Vector3): void {
		const { limits } = this.#settings;
		const distance = clamp(this.#view.distance * factor, limits.distance);
		const target = around.clone().lerp(this.#target, distance / this.#view.distance);

		// The farther away the camera is, the closer the target stays to where it started.
		const start = new Vector3(...this.#settings.target);
		const closeness = (limits.distance.max - distance) / (limits.distance.max - limits.distance.min);
		const reach = (corner: Vector) => start.clone().lerp(new Vector3(...corner), closeness);
		target.clamp(reach(limits.targetArea.min), reach(limits.targetArea.max));
		this.#moveTo({ ...this.#view, distance }, target);
	}

	/** Rises over anything that has moved to where the camera is. */
	riseClear(): void {
		this.#moveTo(this.#view, this.#target);
	}

	#moveTo(wanted: OrbitView, target: Vector3): void {
		const { limits } = this.#settings;
		const view = {
			azimuth: wanted.azimuth,
			elevation: clamp(wanted.elevation, limits.elevation),
			distance: clamp(wanted.distance, limits.distance),
		};
		const obstacles = this.#obstacles();
		const isFree = (elevation: number) => this.#isFree(positionAt({ ...view, elevation }, target), obstacles);

		if (isFree(view.elevation)) {
			this.#view = view;
			this.#target = target;
			return;
		}

		let blocked = view.elevation;
		let free = blocked;
		do {
			// With no way over, stay where we are.
			if (free === limits.elevation.max) return;
			blocked = free;
			free = Math.min(free + ELEVATION_STEP, limits.elevation.max);
		} while (!isFree(free));

		for (let i = 0; i < REFINEMENTS; i++) {
			const middle = (blocked + free) / 2;
			if (isFree(middle)) free = middle;
			else blocked = middle;
		}
		this.#view = { ...view, elevation: free };
		this.#target = target;
	}

	#isFree(position: Vector3, obstacles: readonly Obstacle[]): boolean {
		const { objectClearance, personClearance } = this.#settings.limits;
		const local = new Vector3();
		return obstacles.every(({ shape, toLocal, isPerson }) => {
			local.copy(position).applyMatrix4(toLocal);
			return distanceTo(shape, local) >= (isPerson ? personClearance : objectClearance);
		});
	}
}

function positionAt({ azimuth, elevation, distance }: OrbitView, target: Vector3): Vector3 {
	return new Vector3().setFromSphericalCoords(distance, MathUtils.degToRad(90 - elevation), MathUtils.degToRad(azimuth)).add(target);
}

/** From a point, given in the shape's own space, to the shape's surface; 0 inside it. */
function distanceTo(shape: Shape, { x, y, z }: Vector3): number {
	const beyond = (value: number, half: number) => Math.max(Math.abs(value) - half, 0);
	switch (shape.kind) {
		case "box": {
			const [halfX, halfY, halfZ] = shape.halfExtent;
			return Math.hypot(beyond(x, halfX), beyond(y, halfY), beyond(z, halfZ));
		}
		case "sphere":
			return beyond(Math.hypot(x, y, z), shape.radius);
		case "capsule":
			return beyond(Math.hypot(x, beyond(y, shape.halfHeight), z), shape.radius);
		case "cylinder":
			return Math.hypot(beyond(Math.hypot(x, z), shape.radius), beyond(y, shape.halfHeight));
	}
}

function clamp(value: number, { min, max }: Range): number {
	return Math.min(Math.max(value, min), max);
}
