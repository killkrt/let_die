# Determinism check

Every Attempt must play out identically on every device ([ADR 0001](adr/0001-deterministic-jolt-physics-decides-outcomes.md)). The check runs a small proof scene (a ball hitting a pile of crates, a sled hitting a jointed mannequin) for 600 steps of 1/120 s, hashes the physics state Jolt saves at the end, and compares it with the reference in `src/proof/reference.ts`.

## On one machine

```sh
npm test
```

## Across devices

1. Open <https://killkrt.github.io/let_die/check/> on an iPhone, an Android phone and a desktop browser.
2. Each must show a green **Match**. A red **Mismatch** means the physics came out differently there; **Could not run** means it never finished, and the reason is shown under "This device".
3. Record the device, browser version and result in the ticket or milestone notes. The page shows the browser's own description of itself, but some browsers report an outdated system version there, so take versions from the device settings.

To try the page before publishing, run `npm run build && npm run preview -- --host` and open `/check/` at the network address it prints, from a phone on the same Wi-Fi.

**On a mismatch, stop building on the physics.** Record the device, browser and both hashes, and revisit ADR 0001.

## Publishing

`.github/workflows/publish.yml` tests, builds and publishes the site on every push to `main`: the game at <https://killkrt.github.io/let_die/> and the check page under `check/`. It needs one setting, made once: in the GitHub repository, **Settings → Pages → Source: GitHub Actions**.

If a push starts no run, as happened with the very first one, start it by hand: **Actions → Publish to GitHub Pages → Run workflow**, on `main`.

## Changing the reference

The hash changes when the proof scene, the step size or the Jolt build changes. If that was the intention:

1. Put the new hash, shown by the failing test, in `src/proof/reference.ts`.
2. Say why it changed in the commit message.
3. Publish and repeat the check across devices.

If nothing of the sort was meant to change, the failing test has found a bug.

## Keeping the simulation deterministic

- Feed it only literals and the results of `+ - * /`, `Math.sqrt`, `Math.round`, `Math.min` and `Math.max`, which are exact everywhere. `Math.sin`, `Math.cos`, `Math.pow` and similar may differ between browsers.
- Create bodies in a fixed order.
- Never change the step size; run more or fewer steps instead.
