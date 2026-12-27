import type { Attempt, Harm } from "../attempt/attempt";
import { HIGHEST_RATING } from "../attempt/rating";
import { element } from "./element";
import { HARM_COLOURS } from "./harm-colours";

/** Worst first, which also keeps the order of the Scenario, and so who is Endangered, out of sight. */
const WORST_FIRST: readonly Harm[] = ["Dead", "Injured", "Unharmed"];

/** The icons over the scene: the best Rating so far, retry, Release, and how the Attempt ended. */
export class Controls {
	readonly #best = element("best");
	readonly #bestRating = element("best-rating");
	readonly #retry = element("retry");
	readonly #release = element("release");
	readonly #ending = element("ending");
	readonly #won = element("won");
	readonly #lost = element("lost");
	readonly #rating = element("rating");
	readonly #harms = element("harms");

	constructor({ onRetry, onRelease }: { onRetry: () => void; onRelease: () => void }) {
		this.#retry.addEventListener("click", onRetry);
		this.#release.addEventListener("click", onRelease);
	}

	/** Shows what fits the phase the Attempt is in now. The best Rating is there to be beaten: only during Stillness. */
	show(attempt: Attempt, best: number | undefined): void {
		const { phase, outcome, rating } = attempt;
		this.#best.toggleAttribute("hidden", phase !== "Stillness" || best === undefined);
		showRating(this.#bestRating, best);
		this.#retry.toggleAttribute("hidden", phase === "Stillness");
		this.#release.toggleAttribute("hidden", phase !== "Drift" && phase !== "Rush");
		this.#ending.toggleAttribute("hidden", phase !== "Ended");
		this.#won.toggleAttribute("hidden", outcome !== "won");
		this.#lost.toggleAttribute("hidden", outcome !== "lost");

		showRating(this.#rating, rating);

		const harms = phase === "Ended" ? attempt.harms().map(({ harm }) => harm) : [];
		harms.sort((a, b) => WORST_FIRST.indexOf(a) - WORST_FIRST.indexOf(b));
		this.#harms.replaceChildren(...harms.map(harmIcon));
	}
}

/** Shows a Rating as that many marks filled in out of the most there can be, or nothing if there is none. */
function showRating(place: Element, rating: number | undefined): void {
	place.toggleAttribute("hidden", rating === undefined);
	if (rating === undefined) return place.replaceChildren();
	place.setAttribute("aria-label", `Rating ${rating} of ${HIGHEST_RATING}`);
	const mark = element<HTMLTemplateElement>("rating-mark").content;
	place.replaceChildren(...Array.from({ length: HIGHEST_RATING }, () => mark.cloneNode(true)));
	[...place.children].forEach((icon, index) => icon.classList.toggle("earned", index < rating));
}

function harmIcon(harm: Harm): Node {
	const icon = element<HTMLTemplateElement>(`harm-${harm}`).content.firstElementChild?.cloneNode(true) as SVGElement;
	icon.style.color = HARM_COLOURS[harm];
	return icon;
}
