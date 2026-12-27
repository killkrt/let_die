import { type Pose, poseBetween } from "../physics/pose";

/** A finished Attempt to look at again. It is only a recording: nothing in it can change the Attempt. */
export interface Replay {
	/** How long the Attempt was, in game time. */
	readonly seconds: number;
	/** Where each body was at a moment of game time, in the order of the Attempt's `bodies`. Before the start or after the end, the nearest there is. */
	posesAt(seconds: number): readonly Pose[];
}

/** Position and rotation. */
const NUMBERS_PER_POSE = 7;

/** Keeps the poses of every step. */
export class Recording {
	readonly #stepsPerSecond: number;
	readonly #bodyCount: number;
	/**
	 * All the numbers in one block, because a phone has to keep them: with single precision, as in the physics engine,
	 * 20 seconds of 86 bodies take 6 MB. As objects they would take many times that.
	 */
	readonly #numbers: Float32Array;
	/** How many moments are recorded: the start, and then one per step. */
	#moments = 0;

	constructor(start: readonly Pose[], { stepsPerSecond, mostSteps }: { stepsPerSecond: number; mostSteps: number }) {
		this.#stepsPerSecond = stepsPerSecond;
		this.#bodyCount = start.length;
		this.#numbers = new Float32Array((mostSteps + 1) * start.length * NUMBERS_PER_POSE);
		this.add(start);
	}

	/** Records where the bodies are after one more step. */
	add(poses: readonly Pose[]): void {
		let at = this.#moments * this.#bodyCount * NUMBERS_PER_POSE;
		for (const { position, rotation } of poses) {
			this.#numbers.set(position, at);
			this.#numbers.set(rotation, at + position.length);
			at += NUMBERS_PER_POSE;
		}
		this.#moments += 1;
	}

	get replay(): Replay {
		const last = this.#moments - 1;
		return {
			seconds: last / this.#stepsPerSecond,
			posesAt: (seconds) => {
				const moment = Math.min(Math.max(seconds * this.#stepsPerSecond, 0), last);
				const before = Math.floor(moment);
				const after = Math.min(before + 1, last);
				return Array.from({ length: this.#bodyCount }, (_, body) =>
					poseBetween(this.#poseAt(before, body), this.#poseAt(after, body), moment - before),
				);
			},
		};
	}

	#poseAt(moment: number, body: number): Pose {
		const at = (moment * this.#bodyCount + body) * NUMBERS_PER_POSE;
		const [x = 0, y = 0, z = 0, i = 0, j = 0, k = 0, w = 0] = this.#numbers.subarray(at, at + NUMBERS_PER_POSE);
		return { position: [x, y, z], rotation: [i, j, k, w] };
	}
}
