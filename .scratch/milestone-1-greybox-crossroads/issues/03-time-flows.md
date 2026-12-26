# 03: Time flows

**What to build:** The player's first Gesture breaks Stillness and the Catastrophe starts to unfold. From then on time never stops: it Drifts while the player does nothing and Rushes while they move the camera. The truck rolls down the slope and runs through the crossing under real physics, the car travels along the cross street, and the people who move follow their authored paths. Motion looks smooth in slow motion. People are not affected by anything yet.

Read the milestone spec (sections "Time", "Physics and determinism", user stories 9–17) before starting.

**Blocked by:** 02 (The frozen crossroads you can look at).

**Status:** ready-for-agent

- [ ] The Attempt core advances by an amount of real time and is told whether a Gesture is in progress; it reports its phase as Stillness, Drift or Rush.
- [ ] The first Gesture breaks Stillness; before it, nothing moves however long the player waits.
- [ ] Game time advances at the Scenario's Drift rate without a Gesture and at its Rush rate during one; Drift is defined as a fraction of Rush. Starting values are those in the spec.
- [ ] The simulation always advances in fixed-size steps; the rates change only how many steps run.
- [ ] The truck, with no brakes, rolls down the slope and through the crossing by physics alone; the moving car and walking people follow their authored motion.
- [ ] The shell draws poses interpolated between the two latest steps, so Drift and Rush look smooth rather than stepped.
- [ ] A pointer counts as a Gesture only while it actually moves beyond a small threshold; a finger resting still does not, and small trembles are ignored. A short grace period avoids flicker between Rush and Drift.
- [ ] Camera movement changes only the rate of time and never feeds a value into the simulation.
- [ ] Hiding the page or switching app freezes the Attempt, and returning resumes it; nothing else stops time after Stillness.
- [ ] Time rates, Gesture threshold and grace period are tunable in one place.
- [ ] Automated tests at the Attempt core cover: Stillness holds without a Gesture; the same real time advances game time by the Drift and Rush rates; the same sequence of timed inputs gives the same physics state hash.

## Comments
