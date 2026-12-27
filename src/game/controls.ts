import type { Attempt, Harm } from "../attempt/attempt";
import { HARM_COLOURS } from "./harm-colours";

/** Worst first, which also keeps the order of the Scenario, and so who is Endangered, out of sight. */
const WORST_FIRST: readonly Harm[] = ["Dead", "Injured", "Unharmed"];

/** The icons over the scene: retry, Release, and how the Attempt ended. */
export class Controls {
	readonly #retry = element("retry");
	readonly #release = element("release");
	readonly #ending = element("ending");
	readonly #won = element("won");
	readonly #lost = element("lost");
	readonly #harms = element("harms");

	constructor({ onRetry, onRelease }: { onRetry: () => void; onRelease: () => void }) {
		this.#retry.addEventListener("click", onRetry);
		this.#release.addEventListener("click", onRelease);
	}

	/** Shows what fits the phase the Attempt is in now. */
	show(attempt: Attempt): void {
		const { phase, outcome } = attempt;
		this.#retry.toggleAttribute("hidden", phase === "Stillness");
		this.#release.toggleAttribute("hidden", phase !== "Drift" && phase !== "Rush");
		this.#ending.toggleAttribute("hidden", phase !== "Ended");
		this.#won.toggleAttribute("hidden", outcome !== "won");
		this.#lost.toggleAttribute("hidden", outcome !== "lost");

		const harms = phase === "Ended" ? attempt.harms().map(({ harm }) => harm) : [];
		harms.sort((a, b) => WORST_FIRST.indexOf(a) - WORST_FIRST.indexOf(b));
		this.#harms.replaceChildren(...harms.map(harmIcon));
	}
}

function harmIcon(harm: Harm): Node {
	const icon = element<HTMLTemplateElement>(`harm-${harm}`).content.firstElementChild?.cloneNode(true) as SVGElement;
	icon.style.color = HARM_COLOURS[harm];
	return icon;
}

function element<T extends Element = Element>(id: string): T {
	const found = document.querySelector<T>(`#${id}`);
	if (!found) throw new Error(`The page has no #${id}`);
	return found;
}
