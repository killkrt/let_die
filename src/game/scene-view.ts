import {
	BoxGeometry,
	type BufferGeometry,
	CapsuleGeometry,
	Box3,
	Color,
	CylinderGeometry,
	DirectionalLight,
	Fog,
	Group,
	HemisphereLight,
	MathUtils,
	Mesh,
	MeshLambertMaterial,
	type Object3D,
	PerspectiveCamera,
	PlaneGeometry,
	Raycaster,
	Scene,
	SphereGeometry,
	Vector2,
	Vector3,
	WebGLRenderer,
} from "three";
import type { Aim, GroundVector } from "../attempt/aims";
import type { Body, Harm, PersonHarm } from "../attempt/attempt";
import type { Marking, Material } from "../attempt/scenario";
import type { Pose } from "../physics/pose";
import type { Shape } from "../physics/shapes";
import { AimPreview, PREVIEW_LAYER } from "./aim-preview";
import type { Point } from "./gesture-sense";
import { HARM_COLOURS } from "./harm-colours";
import type { Obstacle } from "./orbit-camera";

const COLOURS: Record<Material, string> = {
	asphalt: "#6b7078",
	pavement: "#b9bcc0",
	grass: "#93a886",
	"road paint": "#eceef0",
	truck: "#4f6f94",
	car: "#7d9c8a",
	van: "#dfe2e6",
	barrier: "#c9803f",
	bin: "#4d6b57",
	bicycle: "#39424e",
	furniture: "#8a6f58",
	wall: "#a08d80",
	rubber: "#2b2e33",
	glass: "#35424f",
	person: "#e6c3a0",
};

const SKY = "#cfd8e0";
const VERTICAL_FIELD_OF_VIEW = 40;
/** Narrower screens than this see as much from side to side, and more above and below. */
const NARROWEST_ASPECT = 16 / 9;
const MAX_PIXEL_RATIO = 2;
/** Lifts paint off the surface it is on, in metres. */
const PAINT_LIFT = 0.01;
/** How far away the ground is taken to be where a finger points above the horizon, in metres. */
const FAR_GROUND = 500;

interface DrawnBody {
	readonly id: string;
	readonly group: Group;
	readonly parts: readonly BodyMesh[];
	/** The middle of the body, in its own space. */
	readonly middle: Vector3;
	readonly person?: string;
}

interface BodyMesh {
	readonly shape: Shape;
	readonly mesh: Mesh;
	/** What it is made of, whatever it is showing now. */
	readonly material: MeshLambertMaterial;
}

export interface SceneViewOptions {
	readonly bodies: readonly Body[];
	readonly markings: readonly Marking[];
}

/** Draws the Scenario with plain shapes. */
export class SceneView {
	readonly #canvas: HTMLCanvasElement;
	readonly #renderer: WebGLRenderer;
	readonly #scene = new Scene();
	readonly #camera = new PerspectiveCamera(VERTICAL_FIELD_OF_VIEW, 1, 0.1, 300);
	readonly #bodies: readonly DrawnBody[];
	readonly #aimPreview = new AimPreview();
	readonly #harmMaterials: Record<Harm, MeshLambertMaterial>;

	constructor(canvas: HTMLCanvasElement, { bodies, markings }: SceneViewOptions) {
		this.#canvas = canvas;
		this.#renderer = new WebGLRenderer({ canvas, antialias: true });
		this.#renderer.shadowMap.enabled = true;

		this.#scene.background = new Color(SKY);
		this.#scene.fog = new Fog(SKY, 90, 200);
		this.#scene.add(...createLights(), this.#aimPreview.group);
		this.#camera.layers.enable(PREVIEW_LAYER);

		const materials = new Map<Material, MeshLambertMaterial>();
		const materialFor = (name: Material) => {
			const material = materials.get(name) ?? new MeshLambertMaterial({ color: COLOURS[name] });
			materials.set(name, material);
			return material;
		};

		const harmMaterial = (harm: Harm) => new MeshLambertMaterial({ color: HARM_COLOURS[harm] });
		this.#harmMaterials = { Unharmed: harmMaterial("Unharmed"), Injured: harmMaterial("Injured"), Dead: harmMaterial("Dead") };
		this.#bodies = bodies.map((body) => {
			const group = new Group();
			const parts = body.parts.map(({ shape, material: name, pose }) => {
				const material = materialFor(name);
				const mesh = new Mesh(createGeometry(shape), material);
				mesh.castShadow = true;
				mesh.receiveShadow = true;
				place(mesh, pose);
				group.add(mesh);
				return { shape, mesh, material };
			});
			const middle = new Box3().setFromObject(group).getCenter(new Vector3());
			this.#scene.add(group);
			return { id: body.id, group, parts, middle, person: body.person };
		});

		for (const { material, size, pose } of markings) {
			const mesh = new Mesh(new PlaneGeometry(...size).rotateX(-Math.PI / 2).translate(0, PAINT_LIFT, 0), materialFor(material));
			mesh.receiveShadow = true;
			place(mesh, pose);
			this.#scene.add(mesh);
		}
	}

	/** Moves every body; the poses are in the order of the bodies the view was made with. */
	show(poses: readonly Pose[]): void {
		this.#bodies.forEach(({ group }, index) => {
			const pose = poses[index];
			if (!pose) throw new Error("A body has no pose");
			place(group, pose);
			group.updateMatrixWorld();
		});
	}

	/** Colours the people given by their Harm, and everyone else as usual. */
	showHarms(harms: readonly PersonHarm[]): void {
		const harmOf = new Map(harms.map(({ person, harm }) => [person, harm]));
		for (const { parts, person } of this.#bodies) {
			const harm = person === undefined ? undefined : harmOf.get(person);
			for (const { mesh, material } of parts) mesh.material = harm ? this.#harmMaterials[harm] : material;
		}
	}

	/** Every shape as it was last shown. */
	obstacles(): Obstacle[] {
		return this.#bodies.flatMap(({ parts, person }) =>
			parts.map(({ shape, mesh }) => ({ shape, toLocal: mesh.matrixWorld.clone().invert(), isPerson: person !== undefined })),
		);
	}

	/** What is drawn at a point of the page, unless that is only sky. */
	pointUnder(at: Point): Vector3 | undefined {
		return this.#rayThrough(at).intersectObjects(this.#scene.children)[0]?.point;
	}

	/** The body at a point of the page. When that is only `background`, the nearest other one within `reach` CSS pixels. */
	bodyUnder({ x, y }: Point, { reach, background }: { reach: number; background: ReadonlySet<string> }): string | undefined {
		for (const distance of [0, reach / 2, reach]) {
			for (let eighth = 0; eighth < (distance === 0 ? 1 : 8); eighth++) {
				const angle = (eighth * Math.PI) / 4;
				const id = this.#bodyAt({ x: x + distance * Math.cos(angle), y: y + distance * Math.sin(angle) });
				if (id !== undefined && !background.has(id)) return id;
			}
		}
		return undefined;
	}

	/** Where the middle of a body is on the page, unless it is behind the camera. */
	pointOf(id: string): Point | undefined {
		const { group, middle } = this.#bodyNamed(id);
		const { x, y, z } = group.localToWorld(middle.clone()).project(this.#camera);
		if (z > 1) return undefined;
		const { left, top, width, height } = this.#canvas.getBoundingClientRect();
		return { x: left + ((x + 1) / 2) * width, y: top + ((1 - y) / 2) * height };
	}

	/** Where a body was last shown. */
	poseOf(id: string): Pose {
		const { position, quaternion } = this.#bodyNamed(id).group;
		return { position: [position.x, position.y, position.z], rotation: [quaternion.x, quaternion.y, quaternion.z, quaternion.w] };
	}

	/** The place a point of the page shows on the level ground a body stands on. */
	groundUnder(at: Point, body: string): GroundVector {
		const { origin, direction } = this.#rayThrough(at).ray;
		const height = this.poseOf(body).position[1];
		const along = direction.y < 0 ? Math.min((height - origin.y) / direction.y, FAR_GROUND) : FAR_GROUND;
		return [origin.x + direction.x * along, origin.z + direction.z * along];
	}

	/** Shows what aiming the Action of an object this way would do, or nothing. */
	showAim(aimed: { object: string; aim: Aim } | undefined): void {
		if (!aimed) return this.#aimPreview.hide();
		const { group } = this.#bodyNamed(aimed.object);
		const cameraDistance = this.#camera.position.distanceTo(group.position);
		this.#aimPreview.show(group, this.poseOf(aimed.object), { aim: aimed.aim, cameraDistance });
	}

	#bodyNamed(id: string): DrawnBody {
		const body = this.#bodies.find((candidate) => candidate.id === id);
		if (!body) throw new Error(`There is no ${id} in the view`);
		return body;
	}

	#bodyAt(at: Point): string | undefined {
		const touched = this.#rayThrough(at).intersectObjects(this.#scene.children)[0]?.object;
		return touched && this.#bodies.find(({ group }) => group === touched.parent)?.id;
	}

	#rayThrough({ x, y }: Point): Raycaster {
		const { left, top, width, height } = this.#canvas.getBoundingClientRect();
		const ray = new Raycaster();
		ray.setFromCamera(new Vector2(((x - left) / width) * 2 - 1, 1 - ((y - top) / height) * 2), this.#camera);
		return ray;
	}

	render(from: Vector3, towards: Vector3): void {
		this.#fitCanvas();
		this.#camera.position.copy(from);
		this.#camera.lookAt(towards);
		this.#renderer.render(this.#scene, this.#camera);
	}

	#fitCanvas(): void {
		const { clientWidth: width, clientHeight: height } = this.#canvas;
		const pixelRatio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);
		const fits =
			this.#canvas.width === Math.floor(width * pixelRatio) && this.#canvas.height === Math.floor(height * pixelRatio);
		// The canvas has no size while the rotate-device icon replaces it.
		if (fits || width === 0 || height === 0) return;

		this.#renderer.setPixelRatio(pixelRatio);
		this.#renderer.setSize(width, height, false);
		const aspect = width / height;
		const halfHeight = Math.tan(MathUtils.degToRad(VERTICAL_FIELD_OF_VIEW / 2)) * Math.max(NARROWEST_ASPECT / aspect, 1);
		this.#camera.aspect = aspect;
		this.#camera.fov = 2 * MathUtils.radToDeg(Math.atan(halfHeight));
		this.#camera.updateProjectionMatrix();
	}
}

function createLights(): Object3D[] {
	const sun = new DirectionalLight("#fff4e2", 2.4);
	sun.position.set(-35, 60, 15);
	sun.target.position.set(0, 0, -20);
	sun.castShadow = true;
	sun.shadow.mapSize.set(2048, 2048);
	sun.shadow.normalBias = 0.05;
	Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 1, far: 180 });
	return [sun, sun.target, new HemisphereLight("#e8f0f8", "#8d8a84", 1.6)];
}

function createGeometry(shape: Shape): BufferGeometry {
	switch (shape.kind) {
		case "box": {
			const [x, y, z] = shape.halfExtent;
			return new BoxGeometry(2 * x, 2 * y, 2 * z);
		}
		case "sphere":
			return new SphereGeometry(shape.radius, 24, 16);
		case "capsule":
			return new CapsuleGeometry(shape.radius, 2 * shape.halfHeight, 6, 16);
		case "cylinder":
			return new CylinderGeometry(shape.radius, shape.radius, 2 * shape.halfHeight, 24);
	}
}

function place(object: Object3D, { position, rotation }: Pose): void {
	object.position.set(...position);
	object.quaternion.set(...rotation);
}
