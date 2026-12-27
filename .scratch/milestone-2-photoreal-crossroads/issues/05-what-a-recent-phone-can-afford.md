# What a recent phone can afford

Type: research
Status: resolved

## Question

What are the hard limits and sensible budgets for a photorealistic three.js WebGL 2 scene on high-end phones of the last few years?

- Memory: how much texture and geometry memory a browser tab may use on iOS Safari and on Android Chrome before it is killed; ADR 0002 mentions memory kills on iOS.
- Compression for textures and geometry that three.js supports on WebGL 2, what each saves in download and in memory, and what tools produce them for free.
- Sensible budgets for triangles, draw calls, texture sizes, lightmap sizes and skinned people at a steady frame rate, with the physics also running.
- What image treatments (tone mapping, ambient occlusion, depth of field, motion blur, anti-aliasing) cost on a phone.
- Limits of GitHub Pages on file size, site size and traffic.

## Answer

Resolved 2026-12-27 by a research agent. Full findings, with every claim tagged as verified, reported, inferred or rule of thumb: branch `research/what-a-recent-phone-can-afford` (commit `cb826dc`), file `docs/research/what-a-recent-phone-can-afford.md`. Read it with `git show research/what-a-recent-phone-can-afford:docs/research/what-a-recent-phone-can-afford.md`.

- **No browser documents its memory limit.** On iPhone a WebKit engineer puts the page's soft limit at about 1.5 GB, lower on phones with less memory; for Android Chrome nothing is documented. The limit for texture memory is unknown on both.
- **Compressed textures (KTX2) are the main memory saver:** a 2048 texture costs about 21 MiB uncompressed and about 3 to 5 MiB compressed. three.js r188 loads KTX2, Meshopt and Draco. Free tools produce them: glTF-Transform, gltfpack, KTX-Software.
- **Geometry is small next to textures.**
- **A starting budget for phones** (the researcher's proposal from published rules of thumb, not measured limits): 300 to 500 thousand triangles in view; 100 to 200 draw calls; 150 to 250 MiB of compressed textures; textures mostly 1024, 2048 for large surfaces; one or two 2048 lightmaps; six people at 10 to 20 thousand triangles and one material each; 30 to 50 MB of total download.
- **Image treatments are limited on our renderer.** three.js r188 removed its ambient occlusion, temporal anti-aliasing and reflection passes for the WebGL renderer and has no motion blur for it; depth of field draws the scene twice. So: bake ambient occlusion into the lighting, use the canvas's own anti-aliasing, and skip depth of field and motion blur on phones. The usual add-on library for such effects does not accept our three.js version.
- **GitHub Pages:** site at most 1 GB, files blocked above 100 MiB, about 100 GB of traffic a month, and Git LFS cannot be used with Pages.
- **Frame rate:** iPhone's Low Power Mode holds pages at 30 frames a second on purpose.
- **About ADR 0002:** the iOS memory kills it cites turned out to be a leak in WebGPU, which supports the choice of WebGL 2.

Only a real phone settles: whether the phones' browsers accept the compressed formats (it decides the lightmap format), their largest texture size, how much texture memory survives, how long a physics step takes for the real crossroads, and whether 60 frames a second holds.
