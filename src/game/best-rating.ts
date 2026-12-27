import { HIGHEST_RATING, LOWEST_RATING } from "../attempt/rating";

/** The best Rating the player ever got in a Scenario, remembered on this device only. */
export class BestRating {
	readonly #key: string;
	/** Also kept here, for as long as the page is open, in case the browser refuses to store anything. */
	#best: number | undefined;

	constructor(scenario: string) {
		this.#key = `des-troy: best Rating: ${scenario}`;
		this.#best = this.#read();
	}

	get value(): number | undefined {
		return this.#best;
	}

	/** Remembers a Rating if it beats the best one, also when that comes from another tab. */
	record(rating: number): void {
		this.#best = Math.max(rating, this.#best ?? rating, this.#read() ?? rating);
		try {
			localStorage.setItem(this.#key, String(this.#best));
		} catch {
			// Full, or not allowed: the best Rating is then lost when the page closes.
		}
	}

	/** What is stored, unless it is missing, out of reach or nonsense. */
	#read(): number | undefined {
		try {
			const rating = Number(localStorage.getItem(this.#key));
			return Number.isInteger(rating) && rating >= LOWEST_RATING && rating <= HIGHEST_RATING ? rating : undefined;
		} catch {
			return undefined;
		}
	}
}
