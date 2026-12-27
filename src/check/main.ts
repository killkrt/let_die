import { rerunAttempt } from "../attempt/attempt";
import { crossroads } from "../scenarios/crossroads";
import { REFERENCE_HASH, REFERENCE_LOG } from "./reference";

type State = "match" | "mismatch" | "error";

function element(id: string): HTMLElement {
	const found = document.getElementById(id);
	if (!found) throw new Error(`The page has no #${id}`);
	return found;
}

function show(state: State, verdict: string, deviceHash: string): void {
	element("check").dataset.state = state;
	element("verdict").textContent = verdict;
	element("device-hash").textContent = deviceHash;
}

element("reference-hash").textContent = REFERENCE_HASH;
element("browser").textContent = navigator.userAgent;

try {
	const hash = (await rerunAttempt(crossroads, REFERENCE_LOG)).hash();
	if (hash === REFERENCE_HASH) show("match", "✓ Match", hash);
	else show("mismatch", "✗ Mismatch", hash);
} catch (error) {
	show("error", "Could not run", String(error));
}
