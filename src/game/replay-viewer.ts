import type { Replay } from "../attempt/recording";
import type { Pose } from "../physics/pose";
import { element } from "./element";

/** How wide the handle of the bar is, in CSS pixels. */
const HANDLE_SIZE = 28;

/** Plays a finished Attempt again at real speed, and lets the player scrub through it with a bar. */
export class ReplayViewer {
	readonly #panel = element("replay");
	readonly #toggle = element<HTMLElement>("replay-toggle");
	readonly #play = element("play");
	readonly #pause = element("pause");
	readonly #scrubber = element<HTMLElement>("scrubber");
	readonly #bar = element<HTMLInputElement>("scrubber-bar");
	#replay: Replay | undefined;
	/** The moment shown, in seconds from the start. */
	#moment = 0;
	#isPlaying = false;
	/** The pointer that holds the bar. */
	#finger: number | undefined;

	constructor() {
		this.#scrubber.style.setProperty("--handle", `${HANDLE_SIZE}px`);
		this.#toggle.addEventListener("click", () => {
			if (this.isAtEnd) this.#moment = 0;
			this.#isPlaying = !this.#isPlaying;
			this.#update();
		});

		// Not left to the bar itself, which on some phones only follows a finger that starts exactly on the handle.
		this.#scrubber.addEventListener("pointerdown", (event) => {
			if (this.#finger !== undefined) return;
			this.#scrubber.setPointerCapture(event.pointerId);
			this.#finger = event.pointerId;
			this.#scrubTo(event.clientX);
		});
		this.#scrubber.addEventListener("pointermove", (event) => {
			if (event.pointerId === this.#finger) this.#scrubTo(event.clientX);
		});
		for (const end of ["pointerup", "pointercancel", "lostpointercapture"] as const) {
			this.#scrubber.addEventListener(end, (event) => {
				if (event.pointerId === this.#finger) this.#finger = undefined;
			});
		}
		// From the keyboard.
		this.#bar.addEventListener("input", () => {
			this.#moment = Number(this.#bar.value) * this.#seconds;
			this.#update();
		});
		this.#scrubber.addEventListener("contextmenu", (event) => event.preventDefault());
	}

	/** Shows the bar, at the end of the Replay: what the player has just seen. */
	open(replay: Replay): void {
		this.#replay = replay;
		this.#moment = replay.seconds;
		this.#isPlaying = false;
		this.#update();
	}

	close(): void {
		this.#replay = undefined;
		this.#finger = undefined;
		this.#isPlaying = false;
		this.#update();
	}

	/** Where each body is at the moment shown. Undefined while there is no Replay open. */
	get poses(): readonly Pose[] | undefined {
		return this.#replay?.posesAt(this.#moment);
	}

	/** Whether a Replay is open and shows its last moment. */
	get isAtEnd(): boolean {
		return this.#replay !== undefined && this.#moment >= this.#replay.seconds;
	}

	/** Lets real time pass. The Replay waits while the player holds the bar. */
	advance(realSeconds: number): void {
		if (!this.#isPlaying || this.#finger !== undefined) return;
		this.#moment = Math.min(this.#moment + realSeconds, this.#seconds);
		if (this.isAtEnd) this.#isPlaying = false;
		this.#update();
	}

	get #seconds(): number {
		return this.#replay?.seconds ?? 0;
	}

	#scrubTo(x: number): void {
		const { left, width } = this.#scrubber.getBoundingClientRect();
		// The middle of the handle cannot reach the ends of the bar.
		const fraction = (x - left - HANDLE_SIZE / 2) / (width - HANDLE_SIZE);
		this.#moment = Math.min(Math.max(fraction, 0), 1) * this.#seconds;
		this.#update();
	}

	#update(): void {
		this.#panel.toggleAttribute("hidden", !this.#replay);
		this.#play.toggleAttribute("hidden", this.#isPlaying);
		this.#pause.toggleAttribute("hidden", !this.#isPlaying);
		const fraction = this.#seconds > 0 ? this.#moment / this.#seconds : 0;
		this.#bar.value = String(fraction);
		this.#scrubber.style.setProperty("--played", String(fraction));
	}
}
