import { expect, test } from "vitest";
import { crossroads } from "../scenarios/crossroads";
import type { Aim } from "./aims";
import { type Attempt, type InputLog, rerunAttempt } from "./attempt";
import { harmsOf, playFor, playUntilEnded, start, untilTestEnds } from "./play.test-support";

const UP_THE_TRUCKS_STREET: Aim = { kind: "direction", towards: [-0.2, -1] };
const TOWARDS_THE_VAN: Aim = { kind: "direction", towards: [-1, 0] };

test("re-running a won Attempt from its input log alone reproduces it exactly", async () => {
	const original = await start(crossroads);
	playFor(original, 20, true);
	original.perform("car", UP_THE_TRUCKS_STREET);
	playFor(original, 7, false);
	original.release();
	playFor(original, crossroads.tuning.longestAttempt, false);
	expect(original.outcome).toBe("won");
	expect(original.rating).toBeGreaterThanOrEqual(1);

	// As text, to be sure that nothing else is carried over.
	const log = JSON.parse(JSON.stringify(original.log)) as InputLog;
	expect(log.release).toBeGreaterThan(240);

	expect(readingsOf(await rerun(log))).toEqual(readingsOf(original));
});

test("re-running reproduces several Actions, performed at the same step or not, with no Release", async () => {
	const original = await start(crossroads);
	original.advance(0, true);
	original.perform("bin 1", TOWARDS_THE_VAN);
	original.perform("roadworks barrier", { kind: "position", at: [0.5, -14] });
	playFor(original, 20, true);
	original.perform("car", UP_THE_TRUCKS_STREET);
	playUntilEnded(original);
	expect(original.log.actions.map(({ step }) => step).slice(0, 2)).toEqual([0, 0]);

	expect(readingsOf(await rerun(original.log))).toEqual(readingsOf(original));
});

test("re-running an empty log is doing nothing", async () => {
	const attempt = await rerun({ actions: [] });

	expect(attempt.phase).toBe("Ended");
	expect(attempt.outcome).toBe("lost");
	expect(harmsOf(attempt)).toMatchObject({ pedestrian: "Dead", diner: "Dead" });
});

test.each<{ what: string; log: InputLog }>([
	{ what: "an Action the Scenario does not have", log: { actions: [{ step: 0, object: "van", aim: TOWARDS_THE_VAN }] } },
	{ what: "an Action after Release", log: { actions: [{ step: 200, object: "car", aim: TOWARDS_THE_VAN }], release: 100 } },
	{ what: "an Action after the end", log: { actions: [{ step: 100_000, object: "car", aim: TOWARDS_THE_VAN }] } },
	{ what: "a Release after the end", log: { actions: [], release: 100_000 } },
])("a log with $what cannot be re-run", async ({ log }) => {
	await expect(rerunAttempt(crossroads, log)).rejects.toThrow("cannot be re-run");
});

async function rerun(log: InputLog): Promise<Attempt> {
	return untilTestEnds(await rerunAttempt(crossroads, log));
}

/** Everything that can be read from an Attempt that has ended. */
function readingsOf(attempt: Attempt) {
	const { phase, outcome, rating, log, replay } = attempt;
	return { phase, outcome, rating, log, replaySeconds: replay?.seconds, midReplay: replay?.posesAt(5), harms: attempt.harms(), poses: attempt.poses(), hash: attempt.hash() };
}
