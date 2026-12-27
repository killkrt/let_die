# 04: People get hit

**What to build:** The Catastrophe now has consequences. A person struck hard enough visibly becomes a body thrown by physics. When everything has come to rest the Attempt ends and the player sees who ended up Unharmed, Injured or Dead, and that the Attempt is lost — because with no Action at all, the truck kills at least one Endangered. A retry control brings back exactly the same Stillness.

Read the milestone spec (sections "People and Harm", "Outcome and Rating", "Scenario 1: the crossroads", user stories 19, 21, 36–40, 43–44) before starting.

**Blocked by:** 03 (Time flows).

**Status:** resolved

- [x] Until struck, each person follows only their authored motion and reacts to nothing else.
- [x] A person struck above a threshold becomes a jointed physics body from that step on and is visibly thrown.
- [x] Each person's Harm is judged from the strongest impact they experienced: Unharmed, Injured or Dead, using the Scenario's two thresholds.
- [x] The Attempt ends when every body is at rest after the truck has stopped, or at a cap of game time, whichever comes first; the core reports the Ended phase.
- [x] The Attempt is lost when any Endangered is Dead, and won otherwise.
- [x] Scenario 1 is laid out so that with no Action both Endangered are in the truck's line and at least one ends up Dead.
- [x] At the end the player sees each person's Harm as a colour on the mannequin and in an icon list, and an icon for won or lost; no words.
- [x] A retry control is available at any time after Stillness is broken and restores exactly the same Stillness.
- [x] Harm thresholds and the game-time cap are tunable in one place.
- [x] Automated tests at the Attempt core cover: the no-Action Attempt reaches Ended and is lost, with the expected Harm for each of the six people; an Attempt left alone still reaches Ended at the cap; two no-Action Attempts give the same Harm and the same hash.
- [x] Owner check: struck mannequins look believable enough to judge the ragdoll approach; the judgement is recorded under this ticket's Comments.

## Comments

**2026-12-27, agent (from ticket 03).** Nothing stops the truck yet. It crosses the far corner at about 15 m/s and, after about 8.6 s of game time, leaves the ground at z = 60 and falls for ever; the car does the same at x = -60 after about 10.5 s. The spec wants the truck to end up on the far corner, and "at rest after the truck has stopped" can never happen until something stops both.

**2026-12-27, agent.** Implemented on `milestone-1-greybox-crossroads`. Still open: the owner check on how believable struck mannequins look.

- With no Action the Attempt ends after about 7.7 s of game time, by rest. The pedestrian and the diner are both Dead, each from an impact of about 15.7 m/s; nobody else is touched.
- An impact is measured as the change of speed it is worth to the person, in m/s: the closing speed, reduced when the thing that hits is not much heavier than a person. Falls count, which is why merely being knocked down gives Injured (5 to 7.6 m/s in trials).
- Starting values, all in the Scenario's `tuning`: a person is thrown from 0.5, Injured from 2.5, Dead from 10; the cap is 20 s of game time.
- What stops the truck: a low garden wall behind the table, and a little rolling resistance so that it does not roll back for ever. The car now brakes at 4 s and stops beside the van.
- "Every body at rest" leaves out people who were not struck: the walker may still be walking when the Attempt ends.
- Retry also brings the camera back to the Opening View. A second finger that keeps dragging during the retry breaks the new Stillness, as any Gesture does.
- The hash must not be compared during Stillness: until the first step, the engine leaves some values of the wheels unset.
- Checked in desktop Chrome with the mouse, with 25 retries in a row. Not tried on a phone and not published.
- For ticket 05: a truck or car that leaves the edge of the world falls until the cap. A bin (15 kg) must hit a person at more than about 3.2 m/s to knock them over.

**2026-12-27, agent.** Published at <https://killkrt.github.io/let_die/> at the owner's request, for the check on an iPhone.

**2026-12-27, agent.** Owner check passed: the owner judged the struck bodies believable, so the ragdoll approach stands. Device not recorded.
