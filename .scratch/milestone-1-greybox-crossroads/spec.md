# Spec: Milestone 1 — Greybox Crossroads

Status: ready-for-agent

Terms in capitals (Scenario, Attempt, Gesture, Drift, Rush, …) are defined in the project glossary. ADR 0001 (deterministic Jolt physics) and ADR 0002 (WebGL 2 renderer) apply to everything below.

## Problem Statement

The game exists only as an idea: a frozen scene, a Catastrophe the player can sense but not see coming, time that flows only as fast as the player acts, and outcomes decided by real physics. Nobody knows yet whether that idea is fun to play, whether the time rules feel right on a phone, or whether the hardest technical promise holds: that every Attempt plays out identically on every device. Spending on photorealistic graphics before answering those questions risks a beautiful scene wrapped around a game that does not work.

## Solution

A complete, playable version of the first Scenario — a crossroads with a runaway truck — drawn with plain shapes and mannequins. It contains every rule of the game: Stillness, Drift and Rush; an orbiting camera; Actions discovered by touch and aimed by dragging; people who end up Unharmed, Injured or Dead; winning, losing and a Rating; Release; and a Replay with a free camera. It runs in the browser on desktop and on modern phones in landscape, is published to GitHub Pages, and comes with a check that the physics gives the same result on iPhone and desktop.

When this milestone is done, the owner can hand a phone to someone, watch them play, and know whether the game deserves its photorealistic version.

## User Stories

### Looking at the scene

1. As a player, I want the Scenario to be completely frozen when it opens, so that I can study it before anything happens.
2. As a player, I want to see the Scenario from a single Opening View during Stillness, so that my first look is a deliberate part of the puzzle.
3. As a player, I want to orbit the camera around the Scenario by dragging one finger, so that I can inspect it from other sides.
4. As a player, I want to zoom with two fingers, so that I can look closer at a part of the Scenario.
5. As a player, I want the zoom and the camera angle to have limits, so that I never end up under the ground, inside an object or too close to a person.
6. As a desktop player, I want to orbit by dragging the mouse and zoom with the wheel, so that I can play without a touch screen.
7. As a phone player, I want the game to fill the screen in landscape, so that I get a wide view of the Scenario.
8. As a phone player holding the phone upright, I want an icon telling me to rotate it, so that I understand why the game is not showing.

### Time

9. As a player, I want my first Gesture to break Stillness, so that the Catastrophe starts moving only because I acted.
10. As a player, I want time to keep flowing slowly (Drift) after Stillness is broken even when I do nothing, so that I feel pressure to decide.
11. As a player, I want time to flow faster (Rush) while I move the camera, so that looking around has a cost.
12. As a player, I want time to Rush while I am aiming an Action, so that hesitating over an aim has a cost.
13. As a player, I want a finger resting still on the screen to count as doing nothing, so that I can keep my finger ready without paying for it.
14. As a player, I want small trembles of my finger to be ignored, so that time does not Rush by accident.
15. As a player, I want motion to look smooth in Drift and in Rush, so that slow motion reads as slow motion and not as stutter.
16. As a player, I want time to never pause once Stillness is broken, so that the tension holds until the end of the Attempt.
17. As a player who switches to another app, I want the Attempt to freeze until I come back, so that I do not lose it to a phone call.

### Understanding the danger

18. As a player, I want to sense the Catastrophe from Clues in the scene (a truck far up a sloping street, heading for the crossing), so that I can guess what is coming without being told.
19. As a player, I want several people in the Scenario with only a few of them Endangered, so that working out who to save is part of the puzzle.
20. As a player, I want no text and no markers on the scene, so that everything I learn comes from looking.
21. As a player, I want people to keep doing what they were doing regardless of my Actions, so that the outcome depends on what I do to objects, not on scaring people away.

### Acting

22. As a player, I want to touch an object to find out whether it has an Action, so that exploring the scene reveals what I can do.
23. As a player, I want a touch on an object with no Action to show nothing, so that I learn it is not usable (at the cost of the time the touch took).
24. As a player, I want an icon to show which Action an object offers, so that I know what will happen before I commit.
25. As a player, I want to aim an Action by dragging to choose a direction or a position, so that I decide how it plays out.
26. As a player, I want to see a simple preview of my aim while I drag, so that I know what I am choosing.
27. As a player, I want to cancel an aim before letting go, so that a mistaken touch does not waste the Action.
28. As a player, I want the Action to take effect the moment I let go, so that timing is in my hands.
29. As a player, I want each Action to be usable once per Attempt, so that every choice carries weight.
30. As a player, I want a used Action to no longer be offered, so that I can see what I have left.
31. As a player, I want some Actions to be useless or to make things worse, so that the puzzle is not solved by trying everything.
32. As a player, I want objects to react through real physics, so that I can find solutions the designer did not script.
33. As a player, I want the same Gestures at the same moments to always give the same result, so that I can learn from each Attempt.

### Ending the Attempt

34. As a player, I want a Release control, so that once I have finished acting I can watch the rest at real speed instead of waiting in slow motion.
35. As a player, I want Actions to be impossible after Release, so that Release is a real commitment.
36. As a player, I want the Attempt to end when everything has come to rest, so that the outcome is judged on the final result.
37. As a player, I want an Attempt in which I never Release to still reach its end, so that I am never stuck.
38. As a player, I want to see which people ended up Unharmed, Injured or Dead, so that I understand the result of my Attempt.
39. As a player, I want a person struck hard to visibly fall and be thrown as a body, so that the cost of failure is plain.
40. As a player, I want to win when no Endangered is Dead, so that the goal is clear.
41. As a player, I want a Rating on a won Attempt that drops for each Injured or Dead person and for each Action used, so that a clean, elegant solution is worth more.
42. As a player, I want to see my Rating as icons, not words, so that the screen stays free of text.
43. As a player, I want a retry control available at any time after Stillness is broken, so that I can abandon an Attempt I know is lost.
44. As a player, I want a retry to bring back exactly the same Stillness, so that only my Gestures differ between Attempts.

### Replay

45. As a player, I want a Replay of the finished Attempt at real speed, so that I see the Catastrophe as it really happened.
46. As a player, I want to move the camera freely during the Replay, so that I can look at what I could not afford to look at during the Attempt.
47. As a player, I want to scrub the Replay backwards and forwards, so that I can find the exact moment things went wrong.
48. As a player, I want camera movement in the Replay to cost nothing, so that the Replay is a place to learn without pressure.
49. As a player, I want to go from the Replay straight to a new Attempt, so that I can try what I just learned.

### Progress

50. As a player, I want my best Rating for the Scenario remembered on my device, so that I can come back and try to beat it without an account.

### For the owner and for whoever builds on this

51. As the owner, I want the game published at a GitHub Pages link, so that I can try it on any phone and show it to others.
52. As the owner, I want a check page that shows whether my device produces the same physics result as the reference, so that I can confirm identical outcomes on iPhone and desktop.
53. As the owner, I want the time rates, the Harm thresholds and the Rating weights to be adjustable in one place, so that I can tune the feel of the game by playing.
54. As the owner, I want to judge how believable struck bodies look on mannequins, so that I know the risk before investing in realistic people.
55. As a developer, I want the whole game to run without graphics from a Scenario and a list of timed Gestures, so that automated checks can replay an Attempt in seconds.
56. As a developer, I want automated checks that fail when a change alters the result of a known Attempt, so that determinism cannot break unnoticed.
57. As a developer, I want the deterministic physics build to be reproducible from a documented script, so that the engine can be rebuilt or upgraded later.
58. As a Scenario author, I want the Scenario described as data separate from the rules of the game, so that the photorealistic version and later Scenarios reuse the same rules.

## Implementation Decisions

### Shape

- **One deep module, the Attempt core, holds every rule of the game and has no knowledge of graphics or input devices.** It is created from a Scenario definition and driven through a small interface:
  - advance by an amount of real time, told whether a Gesture is in progress;
  - ask whether an object offers an unused Action;
  - perform an Action with an aim;
  - Release;
  - read the current phase (Stillness, Drift, Rush, Released, Ended), the pose of every body, each person's Harm, the outcome (won or lost, Rating), a hash of the physics state, and the input log.
  - It can also re-run a Scenario from an input log alone and return the same readings.
- **The Scenario definition is data**: bodies and shapes, people and their paths, Actions with their aim kind and allowed range, the Opening View, camera limits, time rates, Harm thresholds and Rating weights.
- **The shell is thin**: a three.js WebGL 2 renderer drawing plain shapes, the orbit camera, touch and mouse handling that turns raw input into "a Gesture is in progress", object picking, the aim preview, the icon controls, and the Replay viewer. It contains no rule that changes an outcome.
- **A determinism check page** runs a fixed input log through the Attempt core in the browser and shows the resulting hash next to the reference hash, with a clear match or mismatch.
- Language and tooling: TypeScript, a standard web bundler and a test runner that executes the Attempt core, including the physics WASM, outside the browser.

### Physics and determinism

- Jolt Physics from our own WASM build with cross-platform determinism on (ADR 0001). The build is produced by a documented, repeatable script; the built artifact is versioned in the repository so that everyday work needs no native toolchain.
- The simulation advances in fixed steps. Starting value: 120 steps per second of game time. Drift, Rush and Release change how many steps run per unit of real time, never the step size.
- The shell draws poses interpolated between the two latest steps, so slow motion is smooth.
- Camera movement changes only the rate of time. It never feeds a value into the simulation.
- An Action is applied at a specific step, with its aim snapped to a fixed grid of values, and written to the input log in that form. The log (Actions with step and aim, plus the step of Release) is enough to reproduce the Attempt exactly.
- No platform-dependent math in any value handed to the simulation; bodies are always created in the same order.
- The physics state hash is computed from the saved state of the physics world at the end of the Attempt.

### Time

- Starting rates, relative to real speed: Stillness 0, Drift 0.05, Rush 0.10, Released 1.0. Drift is defined as a fraction of Rush (starting value one half).
- A Gesture is in progress while a pointer has moved more than a small threshold since the last sample, while an aim is being dragged or held, and for a short fixed pulse after a tap. A short grace period after the last movement avoids flicker between Rush and Drift. Threshold, pulse and grace are tunable.
- Hiding the page or switching app freezes the Attempt; this is the only way time stops after Stillness.
- All of these numbers are starting values to be changed by playtesting.

### People and Harm

- People are mannequins built from simple shapes. Before being struck they follow their authored motion (standing or moving along a straight path) and do not respond to anything else.
- When a person is struck hard enough, they become a jointed physics body (ragdoll) from that step on.
- Harm is judged from the strongest impact a person experienced during the Attempt: below a first threshold Unharmed, above it Injured, above a second threshold Dead. Starting thresholds are part of the Scenario's tuning values.
- Harm is shown on the mannequin (a colour per level) and in an icon list at the end of the Attempt. No blood in this milestone.

### Outcome and Rating

- The Attempt ends when every body is at rest after the truck has stopped, or at a cap of game time, whichever comes first.
- Won when no Endangered is Dead; otherwise lost. A lost Attempt has no Rating.
- Starting Rating formula, on a scale of 1 to 5: start from 5, minus 1 for each Injured person, minus 2 for each Dead Bystander, minus 1 for each Action beyond the first, never below 1.
- Authoring rule for a Scenario: with no Action at all, at least one Endangered ends up Dead. This keeps "do nothing" from being a win.
- The best Rating is stored on the device only.

### Interaction

- Tap an object: if it has an unused Action, its icon appears on the object. A tap is a Gesture.
- Drag from that icon to aim; a simple preview (an arrow for a direction, a ghost shape for a position) follows the drag. Letting go performs the Action at that step. Dragging back onto the icon and letting go cancels it.
- Controls on screen are icons only: Release, retry, and at the end the outcome list, the Rating and the Replay scrubber.
- In the Replay the shell plays back poses recorded at every step of the Attempt; the camera is free and time is scrubbed with a bar. Nothing in the Replay advances or alters an Attempt.
- Landscape only on phones; in portrait, a rotate-device icon replaces the game.

### Scenario 1: the crossroads (starting layout, to be tuned by playing)

- A four-way crossroads. One street slopes down into it. A heavy truck with no brakes is far up the slope in the Opening View, rolling towards a pedestrian crossing.
- Six people:
  - Endangered: a pedestrian midway across the crossing, in the truck's path; and a person seated at a table on the far corner, where the truck ends up after running through the crossing. The first is the obvious one, the second has to be worked out.
  - Bystanders: a person waiting at the kerb beside the crossing; a cyclist stopped on the cross street; a person standing next to a parked van; a person walking along the far pavement.
- Three Actions, each aimed:
  - **Swerve the moving car** (aim: direction). A car is travelling along the cross street. Swerved one way it meets the truck and deflects it; swerved the other way it hits the cyclist.
  - **Push the roadworks barrier** (aim: position on the road). A heavy barrier that can be placed in the truck's path. Placed well it turns the truck; placed badly it sends the truck towards the kerb.
  - **Roll the bins** (aim: direction). A row of wheeled bins, far too light to affect the truck: useless against the Catastrophe, and able to knock a Bystander over.
- Intended for at least two different winning lines (car alone with good timing; barrier alone with good placement) and for a top Rating to require a single well-aimed Action.
- The Clues in this milestone are only shape and position: the slope, the truck's line, where people stand. Finer Clues arrive with the photorealistic version.

### Publishing

- Deployed to GitHub Pages by an automated workflow on the milestone branch's merge target. The determinism check page is published alongside the game.
- Free GitHub Pages needs a public repository. This milestone uses no third-party 3D assets, so nothing licensed is exposed.

## Testing Decisions

- **One seam: the Attempt core, driven through its public interface.** A good test builds an Attempt from a Scenario, feeds it timed Gestures exactly as the shell would, and asserts only what a player could observe: the phase, each person's Harm, won or lost, the Rating, and the physics state hash. Tests never reach into the physics engine or assert on internal structure.
- Behaviours to cover at that seam:
  - Stillness: advancing real time without a Gesture leaves the Scenario untouched.
  - Drift and Rush: the same real time advances game time by the configured rates; Drift is the configured fraction of Rush.
  - No Action: the baseline Attempt is lost, with the expected Harm for each person.
  - A known winning input log wins with the expected Rating; a known decoy log loses.
  - An Action cannot be performed twice, nor after Release, nor on an object that has none.
  - Release runs the rest at real speed and the Attempt reaches Ended.
  - An Attempt that is never Released still reaches Ended at the game-time cap.
  - Re-running an Attempt from its input log gives the same Harm, Rating and hash.
  - A reference hash for a fixed input log is pinned; any change that alters it fails the test and must be a deliberate update.
  - The Rating formula across its cases (Injured Endangered, Dead Bystander, extra Actions, floor of 1).
- **Cross-device determinism** is verified by opening the check page on an iPhone and a desktop browser and confirming that each matches the pinned reference hash. This is a manual check, recorded in the milestone notes with device and browser versions.
- **The shell is verified by hand** on real devices: camera, Gesture detection, aiming, icons, Replay, landscape handling, smoothness. No automated browser tests in this milestone.
- Prior art: none; this is the first code in the repository. These tests set the pattern for later Scenarios.
- The automated suite is expected to run in well under a minute.

## Out of Scope

- Photorealistic assets, baked lighting, light probes, post-processing: milestone 2.
- Audio of any kind: milestone 2.
- Realistic people, walking animation, blood.
- The full set of 4–6 Actions per Scenario; fire or fluids as Actions.
- Harm from anything other than impact (crushing, fire).
- More Scenarios, a Scenario menu, a shared authoring format beyond what Scenario 1 needs.
- Accounts, servers, analytics, monetisation.
- WebGPU.
- Hints, tutorials, on-screen text, translations.
- Automated browser or visual tests.
- Performance work for older or low-end phones.

## Further Notes

- **Order of risk.** The first thing to build is the smallest possible proof of ADR 0001: our Jolt build, a handful of colliding bodies including one ragdoll, a state hash, and the check page compared across iPhone and desktop. If hashes differ, or the build cannot be made reproducible, stop and revisit ADR 0001 before building the rest.
- **Ragdoll judgement.** Story 54 is a judgement call by the owner, made on mannequins. If struck bodies look wrong even here, that is a finding for milestone 2 planning, not a blocker for this one.
- **Every number in this spec is a starting value.** Time rates, thresholds, Rating weights, step rate and the Scenario layout are expected to change through playtesting; the pinned reference hash is updated deliberately when they do.
- **Open glossary point.** The glossary says an Endangered "will end up Injured or Dead" without intervention, while winning only requires that no Endangered is Dead. The authoring rule above (doing nothing leaves at least one Endangered Dead) covers Scenario 1; whether an Endangered who would only be Injured can exist should be settled before a second Scenario is designed.
- The milestone is done when all user stories hold on the published build, the automated suite passes, and the cross-device check is recorded as matching on both device types. (Android was part of this check until the owner, who has no Android phone, dropped it on 2026-12-27.)
