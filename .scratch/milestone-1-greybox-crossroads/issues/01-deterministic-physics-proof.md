# 01: Deterministic physics proof and online check page

**What to build:** The smallest possible proof that ADR 0001 holds. The owner opens a published check page on an iPhone, an Android phone and a desktop browser, and each one reports that its physics result matches the reference. Behind it: the project is set up, Jolt Physics is built by us with cross-platform determinism on, and a tiny headless scene (a handful of colliding bodies and one jointed mannequin being struck) is stepped at a fixed timestep to produce a hash of the physics state. No game rules yet.

Read the milestone spec (sections "Physics and determinism", "Testing Decisions", "Further Notes") and ADR 0001 and ADR 0002 before starting.

**Blocked by:** None (can start immediately).

**Status:** resolved

- [x] The project builds and runs with TypeScript, a web bundler and a test runner that can execute the physics WASM outside the browser.
- [x] Jolt Physics is built from source by a documented, repeatable script with cross-platform determinism turned on; the built artifact is versioned in the repository so everyday work needs no native toolchain.
- [x] A headless proof scene runs a fixed number of fixed-size steps: several rigid bodies colliding, plus one mannequin made of simple shapes joined as a ragdoll and hit by a moving body.
- [x] The scene produces a hash of the saved physics state at the end; running it twice gives the same hash.
- [x] An automated test pins that hash as the reference and fails if it changes.
- [x] No platform-dependent math feeds the simulation, and bodies are always created in the same order.
- [x] A check page runs the same scene in the browser and shows the device's hash next to the reference with a clear match or mismatch, readable on a phone.
- [x] The check page is published to GitHub Pages by an automated workflow.
- [x] The docs explain how to rebuild the physics artifact and how to run the cross-device check.
- [x] Owner check: the page reports a match on an iPhone and a desktop browser; devices and browser versions are recorded under this ticket's Comments.
- [ ] If hashes differ across devices or the build cannot be made repeatable, work stops here and the finding is recorded so ADR 0001 can be revisited.

## Comments

**2026-12-27, agent.** Implemented on `milestone-1-greybox-crossroads`. Reference hash: `7fa6815ad677d8a8`.

- The Jolt build is repeatable: rebuilding from scratch on an arm64 Mac gives byte-identical files. Not tried on an x86-64 host.
- Same hash so far in Node on macOS and Linux (arm64), and in headless Chrome 159, Firefox 162 and WebKit 27.2 on the same Mac. This does not replace the owner check.
- Still open: publishing to GitHub Pages, then the owner check on an iPhone, an Android phone and a desktop browser. See `docs/determinism-check.md`.

**2026-12-27, agent.** Published at <https://killkrt.github.io/let_die/check/>. The first run had to be started by hand; pushes to `main` had not triggered one. The tests also pass on GitHub's `ubuntu-latest` runner, so the reference hash is reproduced there too. Still open: the owner check on the three devices.

**Owner check**, on the published page, reference hash `7fa6815ad677d8a8`:

| Device | System | Browser | Result |
| --- | --- | --- | --- |
| iPhone 17 | iOS 27.3.1 | DuckDuckGo (app version not recorded) | Match |
| Mac (arm64) | macOS 27.3.1 | Firefox 162.0.2 | Match (browser named by the owner, result read by the agent on the same page) |
| Android phone | | | Deferred by the owner on 2026-12-27 |

The owner check stays open until an Android phone reports a match. The owner chose to leave Android out for now.

**2026-12-27, owner.** The Android check is dropped, so the owner check above is complete with the iPhone and the Mac. The last box did not arise: no hash differed and the build is repeatable. The physics has changed since, so ticket 07 asks for the check again with the new hash.
