# 03: Time flows

**What to build:** The player's first Gesture breaks Stillness and the Catastrophe starts to unfold. From then on time never stops: it Drifts while the player does nothing and Rushes while they move the camera. The truck rolls down the slope and runs through the crossing under real physics, the car travels along the cross street, and the people who move follow their authored paths. Motion looks smooth in slow motion. People are not affected by anything yet.

Read the milestone spec (sections "Time", "Physics and determinism", user stories 9–17) before starting.

**Blocked by:** 02 (The frozen crossroads you can look at).

**Status:** resolved

- [x] The Attempt core advances by an amount of real time and is told whether a Gesture is in progress; it reports its phase as Stillness, Drift or Rush.
- [x] The first Gesture breaks Stillness; before it, nothing moves however long the player waits.
- [x] Game time advances at the Scenario's Drift rate without a Gesture and at its Rush rate during one; Drift is defined as a fraction of Rush. Starting values are those in the spec.
- [x] The simulation always advances in fixed-size steps; the rates change only how many steps run.
- [x] The truck, with no brakes, rolls down the slope and through the crossing by physics alone; the moving car and walking people follow their authored motion.
- [x] The shell draws poses interpolated between the two latest steps, so Drift and Rush look smooth rather than stepped.
- [x] A pointer counts as a Gesture only while it actually moves beyond a small threshold; a finger resting still does not, and small trembles are ignored. A short grace period avoids flicker between Rush and Drift.
- [x] Camera movement changes only the rate of time and never feeds a value into the simulation.
- [x] Hiding the page or switching app freezes the Attempt, and returning resumes it; nothing else stops time after Stillness.
- [x] Time rates, Gesture threshold and grace period are tunable in one place.
- [x] Automated tests at the Attempt core cover: Stillness holds without a Gesture; the same real time advances game time by the Drift and Rush rates; the same sequence of timed inputs gives the same physics state hash.

## Comments

**2026-12-27, agent.** Implemented on `milestone-1-greybox-crossroads`.

- Measured in desktop Chrome, against real speed: 0.10 in Rush, 0.05 in Drift, 0 while the page is hidden or out of focus. Mouse, wheel and emulated touch (drag, pinch, resting finger, tremble) were checked. Not tried on a real phone.
- The truck and the car stand on Jolt's sprung wheels with no engine and no brakes. The truck starts at 10 m/s and reaches the crossing after about 4 s of game time: 40 s of real time in Rush, 80 s in Drift. The car passes just ahead of it.
- The car is a physics body coasting at its authored 8 m/s, not an animation, so that the truck can hit it and ticket 05 can swerve it.
- The pedestrian now walks slowly (0.5 m/s, starting 0.5 m further into the crossing), so as to be in the truck's way both in the Opening View and when it arrives.
- People are not in the physics yet: the truck passes through them. Ticket 04 adds that.
- The camera rises when something moves to where it is, so the truck never drives through it.
- An Attempt must be destroyed when it is no longer needed: the engine's memory is fixed, and only a few worlds fit in it.
- Rates, Gesture threshold (3 px) and grace period (0.25 s) are in the Scenario's `tuning`.

**2026-12-27, agent.** Published at <https://killkrt.github.io/let_die/>. The owner tried it on an iPhone and reported that everything works. The owner had been asked to check: the frozen start, a resting finger, smoothness, two-finger zoom, switching app, and the wait before the truck arrives. iOS and browser versions were not recorded. No tuning value was changed.
