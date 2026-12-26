/** Whether the player is here: the page is showing and they have not switched to another window or app. */
export class Presence {
	#isHere = !document.hidden;

	constructor({ onReturn }: { onReturn: () => void }) {
		const update = (isHere: boolean) => {
			const isBack = isHere && !this.#isHere;
			this.#isHere = isHere;
			if (isBack) onReturn();
		};
		window.addEventListener("blur", () => update(false));
		window.addEventListener("focus", () => update(!document.hidden));
		document.addEventListener("visibilitychange", () => update(!document.hidden && document.hasFocus()));
		// Touching the page is proof enough, should the browser not report the focus coming back.
		window.addEventListener("pointerdown", () => update(true), { capture: true });
	}

	get isHere(): boolean {
		return this.#isHere;
	}
}
