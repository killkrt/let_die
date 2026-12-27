import type { Tuning } from "../attempt/scenario";

export interface Point {
	readonly x: number;
	readonly y: number;
}

/** Follows one pointer, or the wheel, and leaves out its trembles. */
export interface Tracker {
	/** Where it has been followed to: behind its real place while it only trembles. */
	readonly at: Point;
	/** Follows it to a new place and returns the place it was followed to before, or nothing for a tremble. */
	follow(to: Point): Point | undefined;
}

/** Knows whether a Gesture is in progress: something moved for real, now or a moment ago. */
export class GestureSense {
	readonly #threshold: number;
	readonly #graceMilliseconds: number;
	#lastMovement = Number.NEGATIVE_INFINITY;

	constructor({ gestureThreshold, gestureGrace }: Tuning) {
		this.#threshold = gestureThreshold;
		this.#graceMilliseconds = gestureGrace * 1000;
	}

	get inProgress(): boolean {
		return performance.now() - this.#lastMovement <= this.#graceMilliseconds;
	}

	/** Ends the Gesture at once, without its grace period. */
	stop(): void {
		this.#lastMovement = Number.NEGATIVE_INFINITY;
	}

	track(start: Point): Tracker {
		let at = start;
		/** Where it was when it last moved far enough to count. */
		let settled = start;
		return {
			get at() {
				return at;
			},
			follow: (to) => {
				if (gap(settled, to) > this.#threshold) {
					settled = to;
					this.#lastMovement = performance.now();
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
