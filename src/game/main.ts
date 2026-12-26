import { createAttempt } from "../attempt/attempt";
import { crossroads } from "../scenarios/crossroads";
import { listenForCameraInput } from "./camera-input";
import { GestureSense } from "./gesture-sense";
import { OrbitCamera } from "./orbit-camera";
import { Presence } from "./presence";
import { SceneView } from "./scene-view";

/** How far the camera turns when a drag is as long as the screen is high. */
const DEGREES_PER_SCREEN_HEIGHT = 180;

const canvas = document.querySelector<HTMLCanvasElement>("#game");
if (!canvas) throw new Error("The page has no #game canvas");

const { markings, camera, tuning } = crossroads;
const attempt = await createAttempt(crossroads);
const view = new SceneView(canvas, { bodies: attempt.bodies, markings });
view.show(attempt.poses());
const orbit = new OrbitCamera(camera, () => view.obstacles());

const gesture = new GestureSense(tuning);
let lastFrame = performance.now();
const presence = new Presence({
	onReturn: () => {
		// The time spent away never happened.
		lastFrame = performance.now();
	},
});

listenForCameraInput(canvas, { gesture, presence }, {
	onDrag: (right, down) => orbit.orbit(-right * DEGREES_PER_SCREEN_HEIGHT, down * DEGREES_PER_SCREEN_HEIGHT),
	onZoom: (factor, at) => orbit.zoom(factor, view.pointUnder(at) ?? orbit.target),
});

requestAnimationFrame(function frame(now) {
	// A frame can be stamped slightly earlier than the moment the player came back.
	const seconds = Math.max(now - lastFrame, 0) / 1000;
	lastFrame = now;
	if (presence.isHere) attempt.advance(seconds, gesture.inProgress);
	view.show(attempt.poses());
	orbit.riseClear();
	view.render(orbit.position, orbit.target);
	requestAnimationFrame(frame);
});
