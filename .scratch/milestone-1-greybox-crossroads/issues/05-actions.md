# 05: The three Actions

**What to build:** The player can now change how the Catastrophe plays out, and so can win. Touching an object reveals whether it offers an Action; dragging aims it; letting go performs it at that instant, once per Attempt. Scenario 1 gets its three Actions: swerve the moving car (aim: direction), push the roadworks barrier (aim: position on the road), and roll the bins (aim: direction, a decoy too light to matter). Real physics decides what each aim leads to.

Read the milestone spec (sections "Interaction", "Physics and determinism", "Scenario 1: the crossroads", user stories 22–33) before starting.

**Blocked by:** 04 (People get hit).

**Status:** resolved

- [x] Tapping an object with an unused Action shows that Action's icon on the object; tapping any other object shows nothing. A tap is a Gesture and costs a short pulse of Rush.
- [x] Dragging from the icon aims the Action; a simple preview follows the drag (an arrow for a direction, a ghost shape for a position). Time Rushes for as long as an aim is in progress, even if the finger is still.
- [x] Letting go performs the Action at that step; dragging back onto the icon and letting go cancels it without using it.
- [x] Each Action can be performed once per Attempt and is no longer offered afterwards.
- [x] The core refuses an Action on an object that has none and an Action already used.
- [x] An Action is applied at a specific step with its aim snapped to a fixed grid of values, and recorded in the Attempt's input log in that form.
- [x] Swerving the car one way makes it meet and deflect the truck; the other way sends it into the cyclist.
- [x] The barrier can be placed anywhere within its allowed area of road; a good placement turns the truck away from both Endangered, a bad one sends it towards the kerb.
- [x] The bins roll where aimed, cannot change the truck's course, and can knock a Bystander over.
- [x] People never react to any Action, and no Action applies to a person.
- [x] Works by touch and by mouse.
- [x] Automated tests at the Attempt core cover: a timed, aimed car Action that wins; a car Action aimed the other way that harms the cyclist; a barrier placement that wins; a bins-only Attempt that is lost; the refusals above; the same input log performed twice gives the same Harm and hash.

## Comments

**2026-12-27, agent.** Implemented on `milestone-1-greybox-crossroads`. Checked in headless Chromium with the mouse and with emulated touch, including a win with the barrier played through the interface. Not tried on a real phone and not published.

- The Scenario was retuned, because at the old numbers no swerve of the car won: truck 9 t (was 12), car 1.8 t (was 1.2) at 10 m/s (was 8), starting at x = 30 (was 24) and braking at 3.7 s (was 4). With no Action the result is unchanged: pedestrian and diner Dead, nobody else touched.
- Swerve: the car really steers with its front wheels until it heads the way it was aimed, then keeps to it. It still brakes at 3.7 s.
- Push: the barrier slides at its own pace to the exact place aimed at, and stops being guided as soon as something knocks it. Its area is the level road between the slope and the crossing.
- Roll: touching any bin rolls all three, and that is the one use. Their wheels are not simulated: they slide with very little friction.
- Aims: 64 directions, and positions every 12.5 cm. The table of directions is built with square roots only, so it is the same on every device.
- No Action is offered during Stillness. The first tap breaks Stillness and shows the icon at once.
- A finger that touches the ground within 16 px of an object counts as touching the object. One that touches a person or an object with no Action shows nothing.
- `tapPulse` (0.3 s) joined the Scenario's `tuning`.

**2026-12-27, agent.** Published at <https://killkrt.github.io/let_die/>. The owner first saw no difference, then, after being given a link that avoids the browser's cached page, reported that it works. Device and browser were not stated, and nothing was said yet about ease of touch, the preview under the finger, or whether the owner won.
