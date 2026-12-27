# 02: The frozen crossroads you can look at

**What to build:** The player opens the game and sees Scenario 1 — the crossroads — in Stillness, drawn with plain shapes: streets with one sloping down into the junction, the truck far up the slope, the car on the cross street, the roadworks barrier, the bins, the table on the far corner, and six mannequins in their places. The camera starts on the Opening View and can orbit and zoom within limits, by touch or mouse. Nothing moves yet: this ticket establishes the Scenario as data, the Attempt core in its Stillness phase, and the thin shell that draws it.

Read the milestone spec (sections "Shape", "Scenario 1: the crossroads", "Interaction", user stories 1–8) before starting.

**Blocked by:** 01 (Deterministic physics proof and online check page).

**Status:** resolved

- [x] Scenario 1 is described as data separate from the rules: bodies and shapes, the six people and where they stand, the Opening View, camera limits and tuning values, following the starting layout in the spec.
- [x] The Attempt core is created from that Scenario, reports the Stillness phase and the pose of every body, and knows nothing about graphics or input devices.
- [x] The game renders the Scenario with three.js on WebGL 2 using plain shapes; Endangered and Bystanders look alike.
- [x] The game opens on the Opening View.
- [x] One-finger drag orbits and two-finger pinch zooms; mouse drag orbits and the wheel zooms.
- [x] The camera cannot go under the ground, inside objects, or closer to people than the zoom limit.
- [x] On a phone the game fills the screen in landscape; in portrait a rotate-device icon replaces it.
- [x] No text and no markers appear on the scene.
- [x] An automated test at the Attempt core shows that advancing real time with no Gesture leaves every pose untouched.
- [x] The game is published to GitHub Pages alongside the check page.

## Comments

**2026-12-27, agent.** Implemented on `milestone-1-greybox-crossroads`.

- Checked in desktop Chrome (mouse, wheel, emulated touch, emulated portrait phone) and WebKit (opening screen only). Not tried on a real phone.
- 40,000 random camera moves on the frozen scene never came closer than 3 m to a person or 0.6 m to the ground.
- Zoom goes towards the fingers or the pointer, so the player can look closer at any part of the Scenario (story 4), the truck included. Zooming out brings the camera back to the centre.
- The street beyond the junction is shifted sideways, so the truck's straight line ends on the far corner where the table is.
- The core does not load Jolt yet: nothing moves in Stillness. Ticket 03 brings it in, with masses and the authored motion of people.
- Of the tuning values only the time rates are in the Scenario so far. Harm thresholds come with ticket 04 and Rating weights with ticket 06.

**2026-12-27, agent.** Published at <https://killkrt.github.io/let_die/>, approved by the owner. Still open: the owner tries it on a real phone (one-finger orbit, pinch, rotate-device icon).

**2026-12-27, agent.** The owner tried the ticket 03 build on an iPhone: dragging and two-finger zoom work. The rotate-device icon was not mentioned, so that is the only check still open here.

**2026-12-27, agent.** The owner saw the rotate-device icon work on an iPhone 17. Nothing is left to check here.
