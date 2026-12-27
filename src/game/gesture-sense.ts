import type { Tuning } from "../attempt/scenario";

export interface Point {
	readonly x: number;
	readonly y: number;
}

/** Follows one pointer, or the wheel, and leaves out its trembles. */
export interface Tracker {
	/** Where it has been followed to: behind its real place while it only trembles. */
	readonly at: Point;
	/** Whether it ever did more than tremble. */
	readonly hasMoved: boolean;
	/** Follows it to a new place and returns the place it was followed to before, or nothing for a tremble. */
	follow(to: Point): Point | undefined;
}

/** Knows whether a Gesture is in progress: something moved for real or was tapped a moment ago, or an aim is held. */
export class GestureSense {
	readonly #threshold: number;
	readonly #graceMilliseconds: number;
	readonly #pulseMilliseconds: number;
	#until = Number.NEGATIVE_INFINITY;
	/** Whether an aim is in progress, which is a Gesture even when the finger is still. */
	isHeld = false;

	constructor({ gestureThreshold, gestureGrace, tapPulse }: Tuning) {
		this.#threshold = gestureThreshold;
		this.#graceMilliseconds = gestureGrace * 1000;
		this.#pulseMilliseconds = tapPulse * 1000;
	}

	get inProgress(): boolean {
		return this.isHeld || performance.now() <= this.#until;
	}

	/** Ends the Gesture at once, without its grace period. */
	stop(): void {
		this.isHeld = false;
		this.#until = Number.NEGATIVE_INFINITY;
	}

	/** Counts a tap, which moves nothing, as a short Gesture. */
	tap(): void {
		this.#lastAtLeast(this.#pulseMilliseconds);
	}

	#lastAtLeast(milliseconds: number): void {
		this.#until = Math.max(this.#until, performance.now() + milliseconds);
	}

	track(start: Point): Tracker {
		let at = start;
		/** Where it was when it last moved far enough to count. */
		let settled = start;
		let hasMoved = false;
		return {
			get at() {
				return at;
			},
			get hasMoved() {
				return hasMoved;
			},
			follow: (to) => {
				if (gap(settled, to) > this.#threshold) {
					settled = to;
					hasMoved = true;
					this.#lastAtLeast(this.#graceMilliseconds);
				}
				if (!this.inProgress) return undefined;
				const from = at;
				at = to;
				return from;
			},
		};
	}
}

export function gap(a: Point, b: Point): number {
	return Math.hypot(a.x - b.x, a.y - b.y);
}
