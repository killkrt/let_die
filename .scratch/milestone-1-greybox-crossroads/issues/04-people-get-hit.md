# 04: People get hit

**What to build:** The Catastrophe now has consequences. A person struck hard enough visibly becomes a body thrown by physics. When everything has come to rest the Attempt ends and the player sees who ended up Unharmed, Injured or Dead, and that the Attempt is lost — because with no Action at all, the truck kills at least one Endangered. A retry control brings back exactly the same Stillness.

Read the milestone spec (sections "People and Harm", "Outcome and Rating", "Scenario 1: the crossroads", user stories 19, 21, 36–40, 43–44) before starting.

**Blocked by:** 03 (Time flows).

**Status:** ready-for-agent

- [ ] Until struck, each person follows only their authored motion and reacts to nothing else.
- [ ] A person struck above a threshold becomes a jointed physics body from that step on and is visibly thrown.
- [ ] Each person's Harm is judged from the strongest impact they experienced: Unharmed, Injured or Dead, using the Scenario's two thresholds.
- [ ] The Attempt ends when every body is at rest after the truck has stopped, or at a cap of game time, whichever comes first; the core reports the Ended phase.
- [ ] The Attempt is lost when any Endangered is Dead, and won otherwise.
- [ ] Scenario 1 is laid out so that with no Action both Endangered are in the truck's line and at least one ends up Dead.
- [ ] At the end the player sees each person's Harm as a colour on the mannequin and in an icon list, and an icon for won or lost; no words.
- [ ] A retry control is available at any time after Stillness is broken and restores exactly the same Stillness.
- [ ] Harm thresholds and the game-time cap are tunable in one place.
- [ ] Automated tests at the Attempt core cover: the no-Action Attempt reaches Ended and is lost, with the expected Harm for each of the six people; an Attempt left alone still reaches Ended at the cap; two no-Action Attempts give the same Harm and the same hash.
- [ ] Owner check: struck mannequins look believable enough to judge the ragdoll approach; the judgement is recorded under this ticket's Comments.

## Comments

**2026-12-27, agent (from ticket 03).** Nothing stops the truck yet. It crosses the far corner at about 15 m/s and, after about 8.6 s of game time, leaves the ground at z = 60 and falls for ever; the car does the same at x = -60 after about 10.5 s. The spec wants the truck to end up on the far corner, and "at rest after the truck has stopped" can never happen until something stops both.
