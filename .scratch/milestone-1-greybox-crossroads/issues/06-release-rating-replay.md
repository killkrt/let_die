# 06: Release, Rating and Replay

**What to build:** The Attempt gets its ending. When the player has finished acting they Release: the rest plays out at real speed and no further Action is possible. A won Attempt gets a Rating shown as icons, and the best Rating is remembered on the device. Then comes the Replay: the whole Attempt at real speed, with a free camera and a bar to scrub backwards and forwards at no cost, and a way straight into a new Attempt.

Read the milestone spec (sections "Outcome and Rating", "Interaction", "Testing Decisions", user stories 34–35, 41–42, 45–50) before starting.

**Blocked by:** 05 (The three Actions).

**Status:** resolved

- [x] A Release control (an icon) is available once Stillness is broken; after Release the Attempt runs at real speed until it ends.
- [x] The core reports the Released phase and refuses any Action after Release; the step of Release is written to the input log.
- [x] A won Attempt gets a Rating from 1 to 5 using the starting formula in the spec: 5, minus 1 per Injured person, minus 2 per Dead Bystander, minus 1 per Action beyond the first, never below 1. A lost Attempt has no Rating.
- [x] The Rating is shown as icons, without words, together with the outcome list.
- [x] The best Rating for the Scenario is stored on the device only and shown when the Scenario is opened again.
- [x] Rating weights are tunable in one place.
- [x] Poses are recorded at every step of the Attempt; the Replay plays them back at real speed.
- [x] In the Replay the camera moves freely within the same limits and a bar scrubs time backwards and forwards; nothing in the Replay advances or alters an Attempt, and camera movement costs nothing.
- [x] From the Replay the player can start a new Attempt directly, back in Stillness on the Opening View.
- [x] The core can re-run a Scenario from an input log alone and return the same Harm, outcome, Rating and hash as the original Attempt.
- [x] Automated tests at the Attempt core cover: Release runs to Ended at real speed; Actions refused after Release; every case of the Rating formula (Injured Endangered, Dead Bystander, extra Actions, floor of 1, no Rating when lost); re-running from the input log reproduces the Attempt exactly.

## Comments

**2026-12-27, agent.** The owner asked for the Release control early, so it was built right after ticket 04: the icon, the Released phase, and `releasedRate` in the Scenario's `tuning`, with tests that it runs to Ended at real speed and gives the same Harm and hash as waiting. Still to do here for Release: refuse Actions after it, and write its step to the input log (neither exists before ticket 05).

**2026-12-27, agent (from ticket 05).** Actions are now refused after Release, with a test. The input log exists (`attempt.log`: step, object, snapped aim) but does not hold the step of Release yet, and nothing re-runs an Attempt from it.

**2026-12-27, agent.** Implemented the rest of the ticket. Checked by hand in headless Chromium with the mouse and with emulated touch, and in WebKit with the mouse only: a win with its Rating, a loss with none, the Replay played and scrubbed both ways, orbit and pinch during it, a new Attempt from it, and the best Rating after a reload. Not tried on a real phone and not published.

- The outcome of no Attempt changed: five Attempts, with and without Actions, end with the same hash as before this ticket.
- `attempt.log` is now `{ actions, release }`, so the tests of ticket 05 read `attempt.log.actions`; what they assert is the same. `rerunAttempt(scenario, log)` returns an Attempt that has Ended, with all its readings, and fails on a log that does not fit the Scenario.
- The weights are `ratingCosts` in the Scenario's `tuning`. The scale (1 to 5) and the free first Action are fixed in `src/attempt/rating.ts`.
- Poses are recorded in the core, because several steps can run in one frame of the shell. An Attempt that runs to the cap of 20 s takes 5.8 MB, and recording adds about 5% to the time of a step (measured on a desktop computer).
- The Replay does not start by itself. The Attempt ends on its final scene with the bar at its end; the play button starts the Replay from the beginning, and pauses it.
- People get the colour of their Harm only at the end of the Replay, as in the Attempt. The outcome list stays in sight throughout.
- The outcome list moved to the top of the screen, to make room for the bar at the bottom.
- The best Rating is shown, next to a cup, only during Stillness. If the browser refuses to store it, it lasts until the page is closed. Anything stored that is not a whole number from 1 to 5 is ignored. It is not reset when the weights or the Scenario are retuned (ticket 07).
- When something in the Replay moves to where the camera is, the camera rises over it and stays there, as in an Attempt.

**2026-12-27, agent (after the code review).** What changed for the player:

- The best Rating moved to the top right, over the sky. At the top left it hid the truck on small phones. Checked in the Opening View at 667x375, 844x390, 932x430 and 1280x720, with no notch and with one on either side: no person and no object that can move is within 90 px of it.
- A retry no longer loses the new Stillness to what the player was already doing. A finger or mouse button that was down is ignored until it is lifted, and a scroll until it pauses for 0.2 s. A new touch, click or drag counts at once, but a new scroll that follows the old one without that pause counts as the same scroll. Checked in Chromium and WebKit with simulated input, not with the momentum of a real trackpad.

Seen on the way and left as it is: in Chromium, tapping retry with a second finger while the first is still on the scene does nothing.

**2026-12-27, owner.** The Replay does not start by itself: it stays behind the play button, with the final scene in sight.
