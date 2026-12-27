import { createAttempt, type Phase } from "../attempt/attempt";
import { crossroads } from "../scenarios/crossroads";
import { ActionControl } from "./action-control";
import { Controls } from "./controls";
import { GestureSense } from "./gesture-sense";
import { OrbitCamera } from "./orbit-camera";
import { Presence } from "./presence";
import { listenForSceneInput } from "./scene-input";
import { SceneView } from "./scene-view";

/** How far the camera turns when a drag is as long as the screen is high. */
const DEGREES_PER_SCREEN_HEIGHT = 180;

const canvas = document.querySelector<HTMLCanvasElement>("#game");
if (!canvas) throw new Error("The page has no #game canvas");

const { objects, markings, camera, tuning } = crossroads;
/** What the player cannot mean to touch: the ground and what is fixed to it. */
const scenery = new Set(objects.filter(({ movable }) => !movable).map(({ id }) => id));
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

const actionControl = new ActionControl({ attempt: () => attempt, view, gesture });

listenForSceneInput(canvas, { gesture, presence }, {
	onDrag: (right, down) => orbit.orbit(-right * DEGREES_PER_SCREEN_HEIGHT, down * DEGREES_PER_SCREEN_HEIGHT),
	onZoom: (factor, at) => orbit.zoom(factor, view.pointUnder(at) ?? orbit.target),
	onTap: (at, reach) => {
		gesture.tap();
		// Breaks Stillness if it still holds: nothing is offered before time flows.
		attempt.advance(0, true);
		actionControl.offer(view.bodyUnder(at, { reach, background: scenery }));
	},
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
		actionControl.offer(undefined);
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
	// After the camera has moved, so that the icon stays on its object.
	actionControl.update();
	requestAnimationFrame(frame);
});
