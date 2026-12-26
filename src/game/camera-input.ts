export interface Point {
	readonly x: number;
	readonly y: number;
}

export interface CameraInput {
	/** One finger or the mouse dragged, as fractions of the element's height. */
	onDrag(right: number, down: number): void;
	/**
	 * Two fingers pinched or the wheel turned: how much farther away the camera should be,
	 * and the point of the page it happened at.
	 */
	onZoom(factor: number, at: Point): void;
}

const WHEEL_ZOOM_PER_PIXEL = 0.0015;
/** Browsers report a trackpad pinch as a wheel with Ctrl held, in much smaller amounts. */
const TRACKPAD_PINCH_ZOOM_PER_PIXEL = 0.01;
const PIXELS_PER_WHEEL_LINE = 16;

/** Turns touch and mouse events on an element into camera moves. */
export function listenForCameraInput(element: HTMLElement, { onDrag, onZoom }: CameraInput): void {
	const pointers = new Map<number, Point>();

	element.addEventListener("pointerdown", (event) => {
		element.setPointerCapture(event.pointerId);
		pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
	});

	element.addEventListener("pointermove", (event) => {
		const from = pointers.get(event.pointerId);
		if (!from) return;
		const to = { x: event.clientX, y: event.clientY };
		pointers.set(event.pointerId, to);

		if (pointers.size === 1) {
			onDrag((to.x - from.x) / element.clientHeight, (to.y - from.y) / element.clientHeight);
		} else if (pointers.size === 2) {
			const other = [...pointers].find(([id]) => id !== event.pointerId)?.[1];
			if (other) onZoom(gap(from, other) / gap(to, other), { x: (to.x + other.x) / 2, y: (to.y + other.y) / 2 });
		}
	});

	for (const end of ["pointerup", "pointercancel", "lostpointercapture"] as const) {
		element.addEventListener(end, (event) => pointers.delete(event.pointerId));
	}

	element.addEventListener(
		"wheel",
		(event) => {
			event.preventDefault();
			const pixels = event.deltaMode === WheelEvent.DOM_DELTA_PIXEL ? event.deltaY : event.deltaY * PIXELS_PER_WHEEL_LINE;
			const zoomPerPixel = event.ctrlKey ? TRACKPAD_PINCH_ZOOM_PER_PIXEL : WHEEL_ZOOM_PER_PIXEL;
			onZoom(Math.exp(pixels * zoomPerPixel), { x: event.clientX, y: event.clientY });
		},
		{ passive: false },
	);

	element.addEventListener("contextmenu", (event) => event.preventDefault());
}

/** Never 0, so that it can be divided by. */
function gap(a: Point, b: Point): number {
	return Math.max(Math.hypot(a.x - b.x, a.y - b.y), 1);
}
