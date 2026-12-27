# 07: Tuning and milestone sign-off

**What to build:** Scenario 1 becomes a fair puzzle and the milestone is closed. The layout and the numbers are adjusted until doing nothing loses, at least two different lines win (the car alone with good timing; the barrier alone with good placement), the bins never win, and a top Rating needs a single well-aimed Action. The reference result for the full Scenario is pinned, the published build is confirmed identical on the three device types, and the owner plays it on a phone to judge whether the game is fun.

Read the whole milestone spec, especially "Scenario 1: the crossroads", "Testing Decisions" and "Further Notes", before starting.

**Blocked by:** 06 (Release, Rating and Replay).

**Status:** ready-for-agent

- [ ] With no Action, at least one Endangered ends up Dead.
- [ ] At least two different winning lines exist, each using a single Action; each is captured as an input log and covered by an automated test asserting the win and its Rating.
- [ ] No Attempt using only the bins wins; this is covered by a test over a spread of aims and timings.
- [ ] The winning aims and timings are not so narrow that a player cannot find them by touch: each winning line tolerates a reasonable spread of aim and timing, shown by tests around the reference inputs.
- [ ] A full Attempt lasts roughly a minute of real time with the tuned Drift and Rush rates.
- [ ] A reference hash for a fixed input log on the tuned Scenario is pinned in the automated suite, and the check page runs that same log.
- [ ] The automated suite passes and runs in well under a minute.
- [ ] Every user story in the spec holds on the published GitHub Pages build; any that does not is listed under this ticket's Comments.
- [ ] Owner check: the check page reports a match for the tuned Scenario on an iPhone, an Android phone and a desktop browser; devices and browser versions are recorded under Comments.
- [ ] Owner check: the owner plays the published build on a phone and records under Comments whether the time rules feel right, which numbers were changed, and whether the game is worth its photorealistic version.
- [ ] The glossary and ADRs are updated for anything this milestone taught that changes a term or a recorded decision.

## Comments

**2026-12-27, agent (from ticket 05).** What a sweep of aims and timings found, for the tuning:

- Outcomes near the truck are very sensitive: neighbouring aims of the barrier 0.5 m apart can win and lose. Of the 80 barrier aims tried, 21 won, mostly with x between -1.5 and -0.5.
- The car wins in narrow windows: about 0.2 s of game time (2 s of real time in Rush) for a given direction, around 1.8 to 2.0 s when aimed up the truck's street, and around 1.0 to 1.2 s when aimed only slightly to that side. 6 of the 77 swerves tried that way won.
- No Attempt with only the bins won (48 tried).
- With the barrier at (0, -15) the truck left the edge of the world and the Attempt counted as won.

**2026-12-27, agent (from milestone 2's map, ticket "What the owner's phones support").** The owner has no Android phone, so the owner check above that asks for a match on an Android phone cannot be done as written. For milestone 2 the owner took Android out of the targets. Whether this milestone's check drops Android too, or waits for a borrowed phone, is the owner's call and was not asked.
