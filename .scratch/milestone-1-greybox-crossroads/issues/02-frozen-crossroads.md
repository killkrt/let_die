# 02: The frozen crossroads you can look at

**What to build:** The player opens the game and sees Scenario 1 — the crossroads — in Stillness, drawn with plain shapes: streets with one sloping down into the junction, the truck far up the slope, the car on the cross street, the roadworks barrier, the bins, the table on the far corner, and six mannequins in their places. The camera starts on the Opening View and can orbit and zoom within limits, by touch or mouse. Nothing moves yet: this ticket establishes the Scenario as data, the Attempt core in its Stillness phase, and the thin shell that draws it.

Read the milestone spec (sections "Shape", "Scenario 1: the crossroads", "Interaction", user stories 1–8) before starting.

**Blocked by:** 01 (Deterministic physics proof and online check page).

**Status:** ready-for-agent

- [ ] Scenario 1 is described as data separate from the rules: bodies and shapes, the six people and where they stand, the Opening View, camera limits and tuning values, following the starting layout in the spec.
- [ ] The Attempt core is created from that Scenario, reports the Stillness phase and the pose of every body, and knows nothing about graphics or input devices.
- [ ] The game renders the Scenario with three.js on WebGL 2 using plain shapes; Endangered and Bystanders look alike.
- [ ] The game opens on the Opening View.
- [ ] One-finger drag orbits and two-finger pinch zooms; mouse drag orbits and the wheel zooms.
- [ ] The camera cannot go under the ground, inside objects, or closer to people than the zoom limit.
- [ ] On a phone the game fills the screen in landscape; in portrait a rotate-device icon replaces it.
- [ ] No text and no markers appear on the scene.
- [ ] An automated test at the Attempt core shows that advancing real time with no Gesture leaves every pose untouched.
- [ ] The game is published to GitHub Pages alongside the check page.

## Comments
