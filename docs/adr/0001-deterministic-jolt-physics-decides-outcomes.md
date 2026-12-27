# Deterministic Jolt physics decides every outcome

The outcome of an Attempt comes from a real rigid-body simulation, not from authored animation, and every Attempt must still start and strike identically on every device. We therefore run Jolt Physics from our own WASM build with `CROSS_PLATFORM_DETERMINISTIC` turned on, stepped at a fixed timestep; Drift and Rush change how many steps run per frame, never the step size.

## Considered Options

- **Authored outcomes with cosmetic physics**: reliable and light, but rejected because the player should be able to find solutions nobody scripted.
- **Rapier (`@dimforge/rapier3d-deterministic`)**: a ready-made package with guaranteed cross-platform determinism, but in 0.21 its spherical and generic joints have no limit API, which makes weak ragdolls. People being visibly hit is central to the game.
- **Babylon.js + Havok**: integrated ragdolls, but no cross-device determinism guarantee could be found.

## Consequences

- The prebuilt `jolt-physics` packages leave the determinism flag off, so we maintain our own Emscripten build (about 8% slower than the default one).
- Determinism also depends on our side: same engine build, same creation order of bodies, and no platform-dependent math (`Math.sin`, `Math.cos`) in values fed to the simulation.
- Collisions are chaotic: aims 12.5 cm apart can end differently. A winning line is therefore judged by the share of wins over the spread a finger needs, never by one set of inputs that happens to win, and a Scenario is tuned until that share is high.
- An early cross-device check (a hash of the world state on iPhone, Android and desktop) is needed before building on top of this. It was done on an iPhone and a Mac; the owner has no Android phone and dropped that part, so identical outcomes on Android are expected but unproven.
