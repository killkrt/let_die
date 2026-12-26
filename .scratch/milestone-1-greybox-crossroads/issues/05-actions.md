# 05: The three Actions

**What to build:** The player can now change how the Catastrophe plays out, and so can win. Touching an object reveals whether it offers an Action; dragging aims it; letting go performs it at that instant, once per Attempt. Scenario 1 gets its three Actions: swerve the moving car (aim: direction), push the roadworks barrier (aim: position on the road), and roll the bins (aim: direction, a decoy too light to matter). Real physics decides what each aim leads to.

Read the milestone spec (sections "Interaction", "Physics and determinism", "Scenario 1: the crossroads", user stories 22–33) before starting.

**Blocked by:** 04 (People get hit).

**Status:** ready-for-agent

- [ ] Tapping an object with an unused Action shows that Action's icon on the object; tapping any other object shows nothing. A tap is a Gesture and costs a short pulse of Rush.
- [ ] Dragging from the icon aims the Action; a simple preview follows the drag (an arrow for a direction, a ghost shape for a position). Time Rushes for as long as an aim is in progress, even if the finger is still.
- [ ] Letting go performs the Action at that step; dragging back onto the icon and letting go cancels it without using it.
- [ ] Each Action can be performed once per Attempt and is no longer offered afterwards.
- [ ] The core refuses an Action on an object that has none and an Action already used.
- [ ] An Action is applied at a specific step with its aim snapped to a fixed grid of values, and recorded in the Attempt's input log in that form.
- [ ] Swerving the car one way makes it meet and deflect the truck; the other way sends it into the cyclist.
- [ ] The barrier can be placed anywhere within its allowed area of road; a good placement turns the truck away from both Endangered, a bad one sends it towards the kerb.
- [ ] The bins roll where aimed, cannot change the truck's course, and can knock a Bystander over.
- [ ] People never react to any Action, and no Action applies to a person.
- [ ] Works by touch and by mouse.
- [ ] Automated tests at the Attempt core cover: a timed, aimed car Action that wins; a car Action aimed the other way that harms the cyclist; a barrier placement that wins; a bins-only Attempt that is lost; the refusals above; the same input log performed twice gives the same Harm and hash.

## Comments
