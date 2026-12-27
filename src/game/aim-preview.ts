import { type BufferGeometry, Group, type Material, Mesh, MeshBasicMaterial, type Object3D, Shape, ShapeGeometry } from "three";
import type { Aim } from "../attempt/aims";
import type { Pose } from "../physics/pose";

/** Things only drawn: a ray sent to find what the player touches does not see them. */
export const PREVIEW_LAYER = 1;

const GHOST_COLOUR = "#ffffff";
/** Unlike anything in the Scenario and unlike the colours of Harm. */
const ARROW_COLOUR = "#2457e6";
/** Its size for each metre between it and the camera, so that it looks as big from anywhere. */
const ARROW = { start: 0.09, length: 0.32, halfWidth: 0.016, headLength: 0.085, headHalfWidth: 0.045 };
/** In metres. */
const ARROW_LIFT = 0.15;

/** Shows where an aim would lead: an arrow for a direction, a ghost of the object for a position. */
export class AimPreview {
	readonly group = new Group();
	readonly #arrow: Mesh;
	readonly #ghost = new Group();
	readonly #ghostMaterial = new MeshBasicMaterial({ color: GHOST_COLOUR, transparent: true, opacity: 0.55, depthWrite: false });
	#ghostOf: Object3D | undefined;

	constructor() {
		// Drawn over everything, so that no object hides it.
		const material = new MeshBasicMaterial({ color: ARROW_COLOUR, transparent: true, opacity: 0.85, depthTest: false });
		this.#arrow = this.#previewMesh(arrowGeometry(), material);
		this.group.add(this.#arrow, this.#ghost);
		this.hide();
	}

	/** `object` is what is aimed, at `pose` now, seen from `cameraDistance` metres away. */
	show(object: Object3D, { position: [x, y, z], rotation }: Pose, { aim, cameraDistance }: { aim: Aim; cameraDistance: number }): void {
		this.#arrow.visible = aim.kind === "direction";
		this.#ghost.visible = aim.kind === "position";
		if (aim.kind === "direction") {
			this.#arrow.position.set(x, y + ARROW_LIFT, z);
			this.#arrow.scale.setScalar(cameraDistance);
			this.#arrow.rotation.y = Math.atan2(aim.towards[0], aim.towards[1]);
		} else {
			this.#haunt(object);
			this.#ghost.position.set(aim.at[0], y, aim.at[1]);
			this.#ghost.quaternion.set(...rotation);
		}
	}

	hide(): void {
		this.#arrow.visible = false;
		this.#ghost.visible = false;
	}

	#haunt(object: Object3D): void {
		if (this.#ghostOf === object) return;
		this.#ghostOf = object;
		this.#ghost.clear();
		for (const part of object.children) {
			if (!(part instanceof Mesh)) continue;
			const mesh = this.#previewMesh(part.geometry, this.#ghostMaterial);
			mesh.position.copy(part.position);
			mesh.quaternion.copy(part.quaternion);
			this.#ghost.add(mesh);
		}
	}

	#previewMesh(geometry: BufferGeometry, material: Material): Mesh {
		const mesh = new Mesh(geometry, material);
		mesh.layers.set(PREVIEW_LAYER);
		mesh.renderOrder = 1;
		return mesh;
	}
}

/** Lies on the ground and points to +z. */
function arrowGeometry(): BufferGeometry {
	const { start, length, halfWidth, headLength, headHalfWidth } = ARROW;
	const neck = start + length - headLength;
	const outline = new Shape();
	outline.moveTo(-halfWidth, start);
	outline.lineTo(halfWidth, start);
	outline.lineTo(halfWidth, neck);
	outline.lineTo(headHalfWidth, neck);
	outline.lineTo(0, start + length);
	outline.lineTo(-headHalfWidth, neck);
	outline.lineTo(-halfWidth, neck);
	// Drawn facing +z, then laid down so that its y becomes +z and it faces up.
	return new ShapeGeometry(outline).rotateX(-Math.PI / 2).rotateY(Math.PI);
}
