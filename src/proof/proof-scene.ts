import type Jolt from "../../vendor/jolt/jolt-physics";
import { type JoltModule, loadJolt } from "../physics/jolt";
import { hashPhysicsState } from "../physics/state-hash";
import { createMannequin, type MannequinReport } from "./mannequin";

const STEPS_PER_SECOND = 120;
const STEP_COUNT = 5 * STEPS_PER_SECOND;

const LAYER_STATIC = 0;
const LAYER_MOVING = 1;
const LAYER_COUNT = 2;

type Vector = readonly [x: number, y: number, z: number];

export interface ProofResult {
	/** Hash of the saved physics state after the last step. */
	readonly hash: string;
	readonly steps: number;
	/** Shows that the scene did what it is meant to do; not part of the hash. */
	readonly mannequin: MannequinReport;
}

/**
 * The smallest scene that puts ADR 0001 to the test: a ball hits a pile of crates while a sled hits
 * a jointed mannequin. Every number is a literal and bodies are created in one fixed order, so the
 * hash must be the same on every device.
 */
export async function runProofScene(): Promise<ProofResult> {
	const jolt = await loadJolt();
	const physics = createPhysics(jolt);
	const system = physics.GetPhysicsSystem();

	addGround(jolt, system);
	addCratePile(jolt, system);
	addBody(jolt, system, new jolt.CylinderShape(0.5, 0.3, 0.05), { position: [-1.6, 0.5, 0.4] });
	addBody(jolt, system, new jolt.SphereShape(0.4), {
		position: [-8, 1, 0.1],
		velocity: [14, 1, 0],
	});

	const mannequin = createMannequin(jolt, system, { feet: [5, 0, 0], layer: LAYER_MOVING });
	addBody(jolt, system, box(jolt, [0.6, 0.35, 0.5]), {
		position: [5.1, 0.6, -5],
		velocity: [0, 0, 10],
	});

	for (let step = 0; step < STEP_COUNT; step++) {
		physics.Step(1 / STEPS_PER_SECOND, 1);
	}

	const result: ProofResult = {
		hash: hashPhysicsState(jolt, system),
		steps: STEP_COUNT,
		mannequin: mannequin.report(),
	};

	mannequin.destroy();
	jolt.destroy(physics);
	return result;
}

function createPhysics(jolt: JoltModule): Jolt.JoltInterface {
	const layerPairs = new jolt.ObjectLayerPairFilterTable(LAYER_COUNT);
	layerPairs.EnableCollision(LAYER_STATIC, LAYER_MOVING);
	layerPairs.EnableCollision(LAYER_MOVING, LAYER_MOVING);

	const broadPhaseLayers = new jolt.BroadPhaseLayerInterfaceTable(LAYER_COUNT, LAYER_COUNT);
	for (const layer of [LAYER_STATIC, LAYER_MOVING]) {
		const broadPhaseLayer = new jolt.BroadPhaseLayer(layer);
		broadPhaseLayers.MapObjectToBroadPhaseLayer(layer, broadPhaseLayer);
		jolt.destroy(broadPhaseLayer);
	}

	const settings = new jolt.JoltSettings();
	settings.mObjectLayerPairFilter = layerPairs;
	settings.mBroadPhaseLayerInterface = broadPhaseLayers;
	settings.mObjectVsBroadPhaseLayerFilter = new jolt.ObjectVsBroadPhaseLayerFilterTable(
		broadPhaseLayers,
		LAYER_COUNT,
		layerPairs,
		LAYER_COUNT,
	);
	// JoltInterface takes ownership of the layer filters and frees them with itself.
	const physics = new jolt.JoltInterface(settings);
	jolt.destroy(settings);
	return physics;
}

function addGround(jolt: JoltModule, system: Jolt.PhysicsSystem): void {
	addBody(jolt, system, box(jolt, [20, 0.5, 20]), { position: [0, -0.5, 0], fixed: true });
}

function addCratePile(jolt: JoltModule, system: Jolt.PhysicsSystem): void {
	const rows: readonly (readonly number[])[] = [[-1.1, 0, 1.1], [-0.55, 0.55], [0]];
	rows.forEach((row, level) => {
		for (const z of row) {
			addBody(jolt, system, box(jolt, [0.5, 0.5, 0.5]), { position: [0, 0.5 + level, z] });
		}
	});
}

function box(jolt: JoltModule, halfExtent: Vector): Jolt.Shape {
	const size = new jolt.Vec3(...halfExtent);
	const shape = new jolt.BoxShape(size);
	jolt.destroy(size);
	return shape;
}

function addBody(
	jolt: JoltModule,
	system: Jolt.PhysicsSystem,
	shape: Jolt.Shape,
	{ position, velocity = [0, 0, 0], fixed = false }: { position: Vector; velocity?: Vector; fixed?: boolean },
): void {
	const at = new jolt.RVec3(...position);
	const rotation = new jolt.Quat(0, 0, 0, 1);
	const settings = new jolt.BodyCreationSettings(
		shape,
		at,
		rotation,
		fixed ? jolt.EMotionType_Static : jolt.EMotionType_Dynamic,
		fixed ? LAYER_STATIC : LAYER_MOVING,
	);
	settings.mLinearVelocity.Set(...velocity);
	system
		.GetBodyInterface()
		.CreateAndAddBody(settings, fixed ? jolt.EActivation_DontActivate : jolt.EActivation_Activate);
	for (const temporary of [settings, rotation, at]) jolt.destroy(temporary);
}
