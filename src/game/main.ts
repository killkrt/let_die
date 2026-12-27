import { createAttempt, type Phase } from "../attempt/attempt";
import { crossroads } from "../scenarios/crossroads";
import { listenForCameraInput } from "./camera-input";
import { Controls } from "./controls";
import { GestureSense } from "./gesture-sense";
import { OrbitCamera } from "./orbit-camera";
import { Presence } from "./presence";
import { SceneView } from "./scene-view";

/** How far the camera turns when a drag is as long as the screen is high. */
const DEGREES_PER_SCREEN_HEIGHT = 180;

const canvas = document.querySelector<HTMLCanvasElement>("#game");
if (!canvas) throw new Error("The page has no #game canvas");

const { markings, camera, tuning } = crossroads;
let attempt = await createAttempt(crossroads);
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

let isRetrying = false;
const controls = new Controls({
	onRelease: () => attempt.release(),
	onRetry: async () => {
		if (isRetrying) return;
		isRetrying = true;
		const abandoned = attempt;
		attempt = await createAttempt(crossroads);
		abandoned.destroy();
		// What the player was doing a moment ago must not break the new Stillness.
		gesture.stop();
		orbit.returnToOpeningView();
		isRetrying = false;
	},
});

let shownPhase: Phase | undefined;
/** Brings the icons and the colours of the people up to date, only when the phase has changed. */
function showPhase(): void {
	if (attempt.phase === shownPhase) return;
	shownPhase = attempt.phase;
	controls.show(attempt);
	view.showHarms(attempt.phase === "Ended" ? attempt.harms() : []);
}

requestAnimationFrame(function frame(now) {
	// A frame can be stamped slightly earlier than the moment the player came back.
	const seconds = Math.max(now - lastFrame, 0) / 1000;
	lastFrame = now;
	if (presence.isHere) attempt.advance(seconds, gesture.inProgress);
	view.show(attempt.poses());
	showPhase();
	orbit.riseClear();
	view.render(orbit.position, orbit.target);
	requestAnimationFrame(frame);
});
