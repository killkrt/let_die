# Determinism check

Every Attempt must play out identically on every device ([ADR 0001](adr/0001-deterministic-jolt-physics-decides-outcomes.md)). The check plays a whole Attempt at the crossroads from a fixed input log, hashes the physics state Jolt saves at the end, and compares it with the reference. The log and the hash are in `src/check/reference.ts`; the automated suite plays the same log. It uses all three Actions, strikes people and Releases, so it covers everything the physics is made of: vehicles, steering, jointed bodies, sliding and collisions.

## On one machine

```sh
npm test
```

## Across devices

1. Open <https://killkrt.github.io/let_die/check/> on an iPhone and a desktop browser. Android is not checked for now: the owner has no Android phone.
2. Each must show a green **Match**. A red **Mismatch** means the physics came out differently there; **Could not run** means it never finished, and the reason is shown under "This device".
3. Record the device, browser version and result in the ticket or milestone notes. The page shows the browser's own description of itself, but some browsers report an outdated system version there, so take versions from the device settings.

To try the page before publishing, run `npm run build && npm run preview -- --host` and open `/check/` at the network address it prints, from a phone on the same Wi-Fi.

**On a mismatch, stop building on the physics.** Record the device, browser and both hashes, and revisit ADR 0001.

## Publishing

`.github/workflows/publish.yml` tests, builds and publishes the site on every push to `main`: the game at <https://killkrt.github.io/let_die/> and the check page under `check/`. It needs one setting, made once: in the GitHub repository, **Settings → Pages → Source: GitHub Actions**.

If a push starts no run, as happened with the very first one, start it by hand: **Actions → Publish to GitHub Pages → Run workflow**, on `main`.

## Changing the reference

The hash changes with the crossroads (its layout and its numbers), the rules that move things, the step size or the Jolt build. If that was the intention:

1. Put the new hash, shown by the failing test, in `src/check/reference.ts`.
2. Say why it changed in the commit message.
3. Publish and repeat the check across devices.

If nothing of the sort was meant to change, the failing test has found a bug.

## Keeping the simulation deterministic

- Feed it only literals and the results of `+ - * /`, `Math.sqrt`, `Math.round`, `Math.min` and `Math.max`, which are exact everywhere. `Math.sin`, `Math.cos`, `Math.pow` and similar may differ between browsers.
- Create bodies in a fixed order.
- Never change the step size; run more or fewer steps instead.
