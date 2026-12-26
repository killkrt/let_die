import type Jolt from "../../vendor/jolt/jolt-physics";
import type { JoltModule } from "./jolt";

/** Things that never move, which need no checking against each other. */
export const LAYER_STATIC = 0;
export const LAYER_MOVING = 1;
const LAYER_COUNT = 2;

/** An empty world with normal gravity along -y. Destroying it destroys the bodies in it. */
export function createPhysics(jolt: JoltModule): Jolt.JoltInterface {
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
