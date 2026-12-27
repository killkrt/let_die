# 07: Tuning and milestone sign-off

**What to build:** Scenario 1 becomes a fair puzzle and the milestone is closed. The layout and the numbers are adjusted until doing nothing loses, at least two different lines win (the car alone with good timing; the barrier alone with good placement), the bins never win, and a top Rating needs a single well-aimed Action. The reference result for the full Scenario is pinned, the published build is confirmed identical on iPhone and desktop, and the owner plays it on a phone to judge whether the game is fun.

Read the whole milestone spec, especially "Scenario 1: the crossroads", "Testing Decisions" and "Further Notes", before starting.

**Blocked by:** 06 (Release, Rating and Replay).

**Status:** resolved

- [x] With no Action, at least one Endangered ends up Dead.
- [x] At least two different winning lines exist, each using a single Action; each is captured as an input log and covered by an automated test asserting the win and its Rating.
- [x] No Attempt using only the bins wins; this is covered by a test over a spread of aims and timings.
- [x] The winning aims and timings are not so narrow that a player cannot find them by touch: each winning line tolerates a reasonable spread of aim and timing, shown by tests around the reference inputs.
- [x] A full Attempt lasts roughly a minute of real time with the tuned Drift and Rush rates.
- [x] A reference hash for a fixed input log on the tuned Scenario is pinned in the automated suite, and the check page runs that same log.
- [x] The automated suite passes and runs in well under a minute.
- [x] Every user story in the spec holds on the published GitHub Pages build; any that does not is listed under this ticket's Comments.
- [x] Owner check: the check page reports a match for the tuned Scenario on an iPhone and a desktop browser; devices and browser versions are recorded under Comments.
- [x] Owner check: the owner plays the published build on a phone and records under Comments whether the time rules feel right, which numbers were changed, and whether the game is worth its photorealistic version.
- [x] The glossary and ADRs are updated for anything this milestone taught that changes a term or a recorded decision.

## Comments

**2026-12-27, agent (from ticket 05).** What a sweep of aims and timings found, for the tuning:

- Outcomes near the truck are very sensitive: neighbouring aims of the barrier 0.5 m apart can win and lose. Of the 80 barrier aims tried, 21 won, mostly with x between -1.5 and -0.5.
- The car wins in narrow windows: about 0.2 s of game time (2 s of real time in Rush) for a given direction, around 1.8 to 2.0 s when aimed up the truck's street, and around 1.0 to 1.2 s when aimed only slightly to that side. 6 of the 77 swerves tried that way won.
- No Attempt with only the bins won (48 tried).
- With the barrier at (0, -15) the truck left the edge of the world and the Attempt counted as won.

**2026-12-27, agent.** The crossroads is tuned and the new reference is pinned. Open: the length of an Attempt (below), the published build, and the two owner checks.

*Numbers changed.*

| What | Old | New | Why |
| --- | --- | --- | --- |
| Truck: starting speed | 10 m/s | 9 m/s | Reaches the barrier slower, so that it can be turned instead of ploughing on |
| Truck: rolling resistance | 0.2 m/s² | 0.9 m/s² | Same, and it no longer coasts for ever, which is how it left the world |
| Car: mass | 1.8 t | 2.5 t | Heavy enough to turn the truck over a wide range of timings |
| Barrier: heading | square to the street | turned by 15° | Catches the truck by the corner nearest the open street and swings it that way |
| Barrier: area | x from -2.5, z from -15 | x from -2, z from -14.25 | Further west it shoves the pedestrian; nearer the slope the truck still pitches |
| Pedestrian: start and walk | x = -0.9, 2.7 m | x = -0.8, 2.8 m | Still in front of the truck, which now arrives later |
| Rolled things: friction | 0.02 | 0.15 | The bins crossed the whole Scenario and pushed the pedestrian clear, and once won |
| Things without wheels: drag on spin | 0.05 (engine default) | 2 | A table rolled on its rim until the cap |

Time rates, Harm thresholds and Rating costs are unchanged.

*Tolerance.* On a 667x375 screen in the Opening View, 10 px of error on the barrier's place is up to 1.4 m across the street and 4 m along it. So the spread is 1.25 m either way across the street, and every distance up the street must do. For the car, with the finger 80 px from the icon and aimed up the street, 10 px is 10° one way and 17° the other at the moment to act: the spread is 17° either way. Timing: 0.1 s of game time either way, which is 1 s of real time in Rush and 2 s in Drift, twice the half second asked for.

*Wins*, one Action each:

| Line | Reference inputs (Rating 5) | Wins within the spread | Rating 5 within it |
| --- | --- | --- | --- |
| Barrier | x = -0.75, z = -13, at 0.5 s | 650 of 651, every position there is from x = -2 to 0.5 | 557 |
| Car | up the truck's street, at 1.9 s | 63 of 63, from 1.8 to 2.0 s | 32 |

- Taking the 10 px literally, with the finger anywhere in that circle around the aim: the barrier won 49 of 49 around the reference place and 44 of 49 around the middle of the truck's lane (x = -2); the car won 147 of 147 within half a second of Rush of the reference moment, and 98 of 98 up to a second off.
- The barrier wins at any moment up to about 3.75 s. From x = 1 eastwards it loses; around x = 0.75 it catches the wrong corner and sends the truck over the west kerb.
- The car's region is wider than the spread: 273 of 273 from 1.8 to 2.1 s with any aim from 28° short of straight up the street round to 85° past it. Turned the other way it never won (357 tried) and hit the cyclist in 42.
- The bins alone never won in 1600 tried. Two or three Actions gave 2 to 4 (52 tried), never 5.
- In 1197 Attempts with the barrier or the car the truck never left the world. With the barrier at (0, -15) it had rolled over the grass behind the garden wall to the south edge and fallen off.

*Length of an Attempt.* Not roughly a minute, so that box stays open:

| Player | Real time |
| --- | --- |
| Does nothing | 171 s |
| Looks around all the time and never acts | 85 s |
| Looks around half the time, acts, never Releases | 143 s (car), 164 s (barrier) |
| Looks around half the time, acts, then Releases | 34 s (car), 20 s (barrier) |

The rates would have to double to reach a minute without Release. That would halve the time to think before the car has to act, from 19-38 s to about 10-19 s, and halve every timing tolerance. The owner approved the present feel in ticket 03, so the choice is left to the owner.

*Reference.* `416e345088e9eed8`, the same in Node 26, headless Chromium 159 and WebKit 27.2 on one Mac. The check page and the suite play the same log. The proof scene of ticket 01 is gone: the crossroads covers all it did and more, and a change of the Jolt build shows in git. The matches recorded in ticket 01 were for the old hash, so the devices must be checked again.

*Tried by hand* on a local production build at 667x375, in headless Chromium with touch and in WebKit with the mouse: both lines win through the interface (Rating 5, and 4 for the car in Chromium), then the Replay, a retry and the best Rating. The Opening View shows the truck, and the best Rating covers nobody and nothing that can move: the nearest is the walker, 74 px away.

*User stories.* None is known not to hold. To confirm on the published build: 51 and 52. To confirm on a real phone: 3, 4, 7, 8, 13, 14, 15, 17, 25 and 52. Story 54 is the owner's judgement.

*Known and left as it is.* In about 1 win in 130 the truck ends on its side and keeps twitching until the cap of 20 s of game time. Release shortens the wait. A best Rating stored before this tuning is kept.

**2026-12-27, owner.** Asked about the length of an Attempt, chose to double the speed of time over keeping the approved feel. `rushRate` went from 0.1 to 0.2, so Drift from 0.05 to 0.1. By calculation from the table above, never Releasing now takes about 70 to 85 s, and 43 s for someone who looks around all the time. The real times under *Tolerance* halve too: 0.1 s of game time is now 0.5 s in Rush, the least that was asked for.

**2026-12-27, agent (after the code review).** An independent sample of about 2,300 Attempts confirmed the win shares, and that in every win the truck stayed in the world. At the new speed both lines were won through the interface in headless Chromium with touch (Rating 5), and the check page matches. One scripted try with the car lost by letting go at 12.8 s, too late: the car must be swerved about 10 s into the Attempt when time Rushes all along.

For the owner to judge while playing, not changed:

- The diner almost never decides the result: whatever saves the pedestrian saves the diner too. The second Endangered is there to be worked out, but nothing forces the player to. It was so before this ticket.
- The car saves the pedestrian by little: it delays the truck by about 0.15 s and the truck passes some 11 cm from them. It can look like luck.
- The truck only clips the pedestrian when nothing is done: started 10 cm further west, they would be missed.
- A badly placed barrier rarely sends the truck towards the kerb. Mostly the truck just misses it.

**2026-12-27, agent (from milestone 2's map, ticket "What the owner's phones support").** The owner has no Android phone, so the owner check above that asks for a match on an Android phone cannot be done as written. For milestone 2 the owner took Android out of the targets. Whether this milestone's check drops Android too, or waits for a borrowed phone, is the owner's call and was not asked.

**2026-12-27, owner.** The Android check is dropped from this milestone. That outcomes are identical on Android stays unproven, and ADR 0001 says so.

**2026-12-27, owner (written down by the agent).** Signed off. The owner played the published build (commit `87f14d0`) on a Mac and on an iPhone 17.

- **Worth its photorealistic version:** yes, as it is.
- **Struck bodies on mannequins (story 54):** believable.
- **Numbers:** none changed after playing.
- **Speed of time:** on the desktop the owner did not notice time going faster when touching. See below.
- **Aiming on the phone:** the finger covers the place an object is being dragged to. The owner suggests putting the anchor icon slightly below, or finding another solution.
- Both remarks go to milestone 2; the owner chose to close this milestone without fixing them.

*Check page*, a match on both, as reported by the owner:

| Device | System | Browser |
| --- | --- | --- |
| iPhone 17 | iOS version not recorded | DuckDuckGo, version not recorded this time (27.3 in milestone 2's "What the owner's phones support") |
| MacBook Air M4 | macOS 27.3.1 | Firefox 162.0.2 (read from the installed app) |

*User stories.* On the iPhone the owner confirmed the rotate-device icon (8), the freeze when switching app (17) and aiming by finger (25); 51 and 52 hold too. No other story was reported as failing. Two hold only in part:

- 11 (time flows faster while moving the camera): it does, but the owner did not feel it.
- 26 (seeing a preview of the aim while dragging): on a phone the finger hides the preview of a position.

*The speed of time, measured by the agent* in desktop Chrome with a mouse, on a local build of the same code. The truck moved at about 1 m/s in Drift and 1.8 to 2.1 m/s while dragging, so Rush works as specified. A click gives 0.3 s of Rush; holding the button still, or moving the mouse without pressing, gives none.
