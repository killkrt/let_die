# Building Jolt Physics

`vendor/jolt/` holds our own WebAssembly build of [Jolt Physics](https://github.com/jrouwe/JoltPhysics), made with `CROSS_PLATFORM_DETERMINISTIC` on (see [ADR 0001](adr/0001-deterministic-jolt-physics-decides-outcomes.md)). It is committed, so everyday work needs only Node. Rebuild it only to upgrade the engine or to change its build options.

## Rebuild

With Docker running:

```sh
npm run jolt:build
```

It takes about half a minute on an Apple silicon Mac, plus a download of about 800 MB the first time (the compiler image).

The script, `tools/jolt/build.sh`, compiles inside a container and overwrites these files in `vendor/jolt/`:

| File | What it is |
| --- | --- |
| `jolt-physics.js` | The engine, with the WASM embedded in it |
| `jolt-physics.d.ts`, `types.d.ts` | TypeScript types |
| `SHA256SUMS` | Checksums of the engine and its types |
| `LICENSE` | Jolt's MIT licence |

## Check that the build is repeatable

Every input is pinned: the compiler image by digest, JoltPhysics.js by commit (which pins the JoltPhysics commit), and the npm tools by JoltPhysics.js's lock file. Rebuilding without changing the script must therefore leave git clean:

```sh
npm run jolt:build && git diff --exit-code vendor/jolt
```

This was confirmed on an arm64 host by two builds from scratch with identical output. It has not been tried on an x86-64 host.

## Upgrade

1. In `tools/jolt/build.sh`, set `JOLT_JS_COMMIT` to the commit of the new JoltPhysics.js release.
2. Set `EMSDK_IMAGE` to the digest of the Emscripten version that release uses (`EMSDK_VERSION` in its `ci/install-emsdk.sh`).
3. Rebuild and run `npm test`. The reference hash will probably change: follow [Changing the reference](determinism-check.md#changing-the-reference).
