# 06: Release, Rating and Replay

**What to build:** The Attempt gets its ending. When the player has finished acting they Release: the rest plays out at real speed and no further Action is possible. A won Attempt gets a Rating shown as icons, and the best Rating is remembered on the device. Then comes the Replay: the whole Attempt at real speed, with a free camera and a bar to scrub backwards and forwards at no cost, and a way straight into a new Attempt.

Read the milestone spec (sections "Outcome and Rating", "Interaction", "Testing Decisions", user stories 34–35, 41–42, 45–50) before starting.

**Blocked by:** 05 (The three Actions).

**Status:** ready-for-agent

- [x] A Release control (an icon) is available once Stillness is broken; after Release the Attempt runs at real speed until it ends.
- [ ] The core reports the Released phase and refuses any Action after Release; the step of Release is written to the input log.
- [ ] A won Attempt gets a Rating from 1 to 5 using the starting formula in the spec: 5, minus 1 per Injured person, minus 2 per Dead Bystander, minus 1 per Action beyond the first, never below 1. A lost Attempt has no Rating.
- [ ] The Rating is shown as icons, without words, together with the outcome list.
- [ ] The best Rating for the Scenario is stored on the device only and shown when the Scenario is opened again.
- [ ] Rating weights are tunable in one place.
- [ ] Poses are recorded at every step of the Attempt; the Replay plays them back at real speed.
- [ ] In the Replay the camera moves freely within the same limits and a bar scrubs time backwards and forwards; nothing in the Replay advances or alters an Attempt, and camera movement costs nothing.
- [ ] From the Replay the player can start a new Attempt directly, back in Stillness on the Opening View.
- [ ] The core can re-run a Scenario from an input log alone and return the same Harm, outcome, Rating and hash as the original Attempt.
- [ ] Automated tests at the Attempt core cover: Release runs to Ended at real speed; Actions refused after Release; every case of the Rating formula (Injured Endangered, Dead Bystander, extra Actions, floor of 1, no Rating when lost); re-running from the input log reproduces the Attempt exactly.

## Comments

**2026-12-27, agent.** The owner asked for the Release control early, so it was built right after ticket 04: the icon, the Released phase, and `releasedRate` in the Scenario's `tuning`, with tests that it runs to Ended at real speed and gives the same Harm and hash as waiting. Still to do here for Release: refuse Actions after it, and write its step to the input log (neither exists before ticket 05).

**2026-12-27, agent (from ticket 05).** Actions are now refused after Release, with a test. The input log exists (`attempt.log`: step, object, snapped aim) but does not hold the step of Release yet, and nothing re-runs an Attempt from it.
