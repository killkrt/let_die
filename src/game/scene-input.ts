import { gap, type GestureSense, type Point, type Tracker } from "./gesture-sense";
import type { Presence } from "./presence";

export interface SceneInput {
	/** One finger or the mouse dragged, as fractions of the element's height. */
	onDrag(right: number, down: number): void;
	/**
	 * Two fingers pinched or the wheel turned: how much farther away the camera should be,
	 * and the point of the page it happened at.
	 */
	onZoom(factor: number, at: Point): void;
	/** Touched and let go without moving. `reach` is how far from the point the player may have meant, in CSS pixels. */
	onTap(at: Point, reach: number): void;
}

/** A finger that stays longer than this is resting, not tapping, in milliseconds. */
const LONGEST_TAP = 500;
/** A finger covers what it touches, so it cannot be as precise as a mouse. */
const FINGER_REACH = 16;
const MOUSE_REACH = 4;

/** Turns of the wheel closer together than this are one movement, which a trackpad keeps up for a while by itself, in milliseconds. */
const WHEEL_PAUSE = 200;

const WHEEL_ZOOM_PER_PIXEL = 0.0015;
/** Browsers report a trackpad pinch as a wheel with Ctrl held, in much smaller amounts. */
const TRACKPAD_PINCH_ZOOM_PER_PIXEL = 0.01;
const PIXELS_PER_WHEEL_LINE = 16;

/**
 * Turns touch and mouse events on an element into camera moves and taps. The camera only ever moves as part of a
 * Gesture, and never while the player is away and time is frozen.
 * Returns a way to ignore, until it is over, whatever input is under way: only what starts afterwards counts.
 */
export function listenForSceneInput(
	element: HTMLElement,
	{ gesture, presence }: { gesture: GestureSense; presence: Presence },
	{ onDrag, onZoom, onTap }: SceneInput,
): { ignoreOngoing(): void } {
	/** Input that started before this moment is ignored. Moments are compared by when things happened, not when they are handled. */
	let ignoredBefore = Number.NEGATIVE_INFINITY;
	const pointers = new Map<number, Tracker>();
	/** The pointer that may turn out to be a tap: down alone, since this moment. */
	let tapping: { readonly pointer: number; readonly since: number } | undefined;

	element.addEventListener("pointerdown", (event) => {
		if (event.timeStamp < ignoredBefore) return;
		element.setPointerCapture(event.pointerId);
		tapping = pointers.size === 0 ? { pointer: event.pointerId, since: performance.now() } : undefined;
		pointers.set(event.pointerId, gesture.track({ x: event.clientX, y: event.clientY }));
	});

	element.addEventListener("pointermove", (event) => {
		if (!presence.isHere) return;
		const to = { x: event.clientX, y: event.clientY };
		const from = pointers.get(event.pointerId)?.follow(to);
		if (!from) return;

		if (pointers.size === 1) {
			onDrag((to.x - from.x) / element.clientHeight, (to.y - from.y) / element.clientHeight);
		} else if (pointers.size === 2) {
			const other = [...pointers].find(([id]) => id !== event.pointerId)?.[1].at;
			if (other) onZoom(pinchGap(from, other) / pinchGap(to, other), { x: (to.x + other.x) / 2, y: (to.y + other.y) / 2 });
		}
	});

	element.addEventListener("pointerup", (event) => {
		const tracker = pointers.get(event.pointerId);
		if (!tracker || tracker.hasMoved || tapping?.pointer !== event.pointerId) return;
		if (performance.now() - tapping.since > LONGEST_TAP) return;
		onTap({ x: event.clientX, y: event.clientY }, event.pointerType === "mouse" ? MOUSE_REACH : FINGER_REACH);
	});

	for (const end of ["pointerup", "pointercancel", "lostpointercapture"] as const) {
		element.addEventListener(end, (event) => pointers.delete(event.pointerId));
	}

	const wheelMovement = { start: Number.NEGATIVE_INFINITY, last: Number.NEGATIVE_INFINITY };
	let turned = 0;
	const wheel = gesture.track({ x: 0, y: turned });
	element.addEventListener(
		"wheel",
		(event) => {
			event.preventDefault();
			if (event.timeStamp - wheelMovement.last > WHEEL_PAUSE) wheelMovement.start = event.timeStamp;
			wheelMovement.last = event.timeStamp;
			if (!presence.isHere || wheelMovement.start < ignoredBefore) return;
			turned += event.deltaMode === WheelEvent.DOM_DELTA_PIXEL ? event.deltaY : event.deltaY * PIXELS_PER_WHEEL_LINE;
			const from = wheel.follow({ x: 0, y: turned });
			if (!from) return;
			const zoomPerPixel = event.ctrlKey ? TRACKPAD_PINCH_ZOOM_PER_PIXEL : WHEEL_ZOOM_PER_PIXEL;
			onZoom(Math.exp((turned - from.y) * zoomPerPixel), { x: event.clientX, y: event.clientY });
		},
		{ passive: false },
	);

	element.addEventListener("contextmenu", (event) => event.preventDefault());

	return {
		ignoreOngoing() {
			ignoredBefore = performance.now();
			pointers.clear();
			tapping = undefined;
		},
	};
}

/** Never 0, so that it can be divided by. */
function pinchGap(a: Point, b: Point): number {
	return Math.max(gap(a, b), 1);
}
