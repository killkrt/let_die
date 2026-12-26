import { createAttempt } from "../attempt/attempt";
import { crossroads } from "../scenarios/crossroads";
import { listenForCameraInput } from "./camera-input";
import { OrbitCamera } from "./orbit-camera";
import { SceneView } from "./scene-view";

/** How far the camera turns when a drag is as long as the screen is high. */
const DEGREES_PER_SCREEN_HEIGHT = 180;

const canvas = document.querySelector<HTMLCanvasElement>("#game");
if (!canvas) throw new Error("The page has no #game canvas");

const { markings, camera } = crossroads;
const attempt = createAttempt(crossroads);
const view = new SceneView(canvas, { bodies: attempt.bodies, markings });
view.show(attempt.poses());
const orbit = new OrbitCamera(camera, () => view.obstacles());

listenForCameraInput(canvas, {
	onDrag: (right, down) => orbit.orbit(-right * DEGREES_PER_SCREEN_HEIGHT, down * DEGREES_PER_SCREEN_HEIGHT),
	onZoom: (factor, at) => orbit.zoom(factor, view.pointAtHeight(orbit.target.y, at) ?? orbit.target),
});

let lastFrame: number | undefined;
requestAnimationFrame(function frame(now) {
	attempt.advance((now - (lastFrame ?? now)) / 1000);
	lastFrame = now;
	view.show(attempt.poses());
	view.render(orbit.position, orbit.target);
	requestAnimationFrame(frame);
});
