import type { Attempt } from "../attempt/attempt";
import { type Aim, AIM_KINDS, snapAim } from "../attempt/aims";
import type { Action } from "../attempt/scenario";
import { element } from "./element";
import { gap, type GestureSense, type Point, type Tracker } from "./gesture-sense";
import type { SceneView } from "./scene-view";

/** Letting go closer than this to the middle of the icon cancels the aim, in CSS pixels. */
const CANCEL_RADIUS = 32;

/** The icon of the Action an object offers. Dragging from it aims the Action, and letting go performs it. */
export class ActionControl {
	readonly #icon = element<HTMLElement>("action");
	readonly #attempt: () => Attempt;
	readonly #view: SceneView;
	readonly #gesture: GestureSense;
	#offered: { readonly object: string; readonly action: Action } | undefined;
	#finger: { readonly pointer: number; readonly tracker: Tracker } | undefined;

	/** The Attempt is asked for every time, because a retry replaces it. */
	constructor({ attempt, view, gesture }: { attempt: () => Attempt; view: SceneView; gesture: GestureSense }) {
		this.#attempt = attempt;
		this.#view = view;
		this.#gesture = gesture;

		this.#icon.addEventListener("pointerdown", (event) => {
			if (this.#finger || !this.#offered) return;
			this.#icon.setPointerCapture(event.pointerId);
			this.#finger = { pointer: event.pointerId, tracker: gesture.track(pointOf(event)) };
			gesture.isHeld = true;
		});
		this.#icon.addEventListener("pointermove", (event) => {
			if (event.pointerId === this.#finger?.pointer) this.#finger.tracker.follow(pointOf(event));
		});
		this.#icon.addEventListener("pointerup", (event) => {
			if (event.pointerId !== this.#finger?.pointer) return;
			this.#finger.tracker.follow(pointOf(event));
			const aim = this.#aim();
			const object = this.#offered?.object;
			this.#letGo();
			if (!aim || object === undefined) return;
			this.#attempt().perform(object, aim);
			this.update();
		});
		for (const end of ["pointercancel", "lostpointercapture"] as const) {
			this.#icon.addEventListener(end, (event) => {
				if (event.pointerId === this.#finger?.pointer) this.#letGo();
			});
		}
		this.#icon.addEventListener("contextmenu", (event) => event.preventDefault());
	}

	/** Offers the Action of this object, if it has one to offer, in place of any other. */
	offer(object: string | undefined): void {
		this.#letGo();
		const action = object === undefined ? undefined : this.#attempt().actionOn(object);
		this.#offered = object !== undefined && action ? { object, action } : undefined;
		if (action) this.#icon.replaceChildren(element<HTMLTemplateElement>(`action-${action.kind}`).content.cloneNode(true));
		this.update();
	}

	/** Keeps the icon on its object and the preview on the aim, and takes both away once the Action is no longer offered. */
	update(): void {
		if (this.#offered && !this.#attempt().actionOn(this.#offered.object)) {
			this.#letGo();
			this.#offered = undefined;
		}
		const at = this.#offered && this.#view.pointOf(this.#offered.object);
		this.#icon.toggleAttribute("hidden", !at);
		if (at) this.#icon.style.translate = `${at.x}px ${at.y}px`;

		const aim = this.#aim();
		this.#icon.classList.toggle("aiming", aim !== undefined);
		this.#view.showAim(this.#offered && aim && { object: this.#offered.object, aim });
	}

	/** What letting go now would do; nothing when it would cancel. */
	#aim(): Aim | undefined {
		if (!this.#offered || !this.#finger?.tracker.hasMoved) return undefined;
		const { object, action } = this.#offered;
		const { at } = this.#finger.tracker;
		const icon = this.#view.pointOf(object);
		if (!icon || gap(icon, at) < CANCEL_RADIUS) return undefined;

		const [x, z] = this.#view.groundUnder(at, object);
		if (AIM_KINDS[action.kind] === "position") return snapAim(action, { kind: "position", at: [x, z] });
		const [fromX, , fromZ] = this.#view.poseOf(object).position;
		return snapAim(action, { kind: "direction", towards: [x - fromX, z - fromZ] });
	}

	#letGo(): void {
		this.#finger = undefined;
		this.#gesture.isHeld = false;
	}
}

function pointOf({ clientX: x, clientY: y }: PointerEvent): Point {
	return { x, y };
}
