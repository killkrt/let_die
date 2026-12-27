# What a recent phone can afford

Research note for the photorealistic milestone. Question: what are the hard limits and sensible budgets for a photorealistic three.js scene on WebGL 2, on high-end phones of the last few years (Safari on iOS, Chrome on Android, landscape), with the physics also running, served from GitHub Pages at zero cost?

Researched on 2026-12-27 against three.js **r188** (the version pinned in `package.json`; three.js source links below point at the `r188` tag).

How to read the marks:

- **[V]** verified on a primary source (documentation, source code, or a statement by an engineer of the project on its own bug tracker).
- **[R]** a report by users (forum post, unconfirmed bug). Useful as a warning, not as a fact.
- **[I]** inferred here: arithmetic or reasoning from verified facts.
- **[T]** a rule of thumb published by someone, not a measured limit.

## Answer in brief

1. **No browser documents a memory limit for a tab's textures.** The best primary evidence for iOS is a WebKit engineer saying the page process on iPhone has a "soft" limit of about 1.5 GB, lower on phones with less RAM [V]. Logs in user reports show a hard limit of 2048 MB on recent iPhones [R]. For Android Chrome nothing is documented; Chromium's own docs only say the OS "can kill the GPU process arbitrarily" [V]. So the budget must be conservative and then measured on real phones.
2. **Textures are the memory problem, and KTX2 solves most of it.** An uncompressed 2048×2048 texture costs about 21 MiB of GPU memory with mipmaps; the same texture from a KTX2 file costs about 5.3 MiB (8 bits per pixel) or 2.7 MiB (4 bits per pixel) [V formula, I arithmetic]. three.js r188 loads KTX2 (ETC1S and UASTC), Meshopt, Draco and quantized geometry [V].
3. **Screen-sized buffers are the second memory problem.** At full device pixel ratio 3 on a large iPhone, one 4× MSAA half-float scene buffer costs about 200 MiB; at pixel ratio 2 about 90 MiB [I]. Keep the existing cap of 2.
4. **three.js r188 has no ambient-occlusion, motion-blur or temporal anti-aliasing pass for `WebGLRenderer`** (removed in r188; they now exist only for `WebGPURenderer`) [V]. Depth of field exists but draws the whole scene twice [V]. Tone mapping is free when drawing straight to the canvas [V].
5. **GitHub Pages:** site at most 1 GB, 100 GB per month soft bandwidth limit, files over 100 MiB blocked, Git LFS not supported with Pages [V].

### Proposed starting budget (phones)

These are starting points to be checked on a real iPhone and a real Android phone, not limits. Desktop can take more.

| Item | Starting budget | Kind | Why |
| --- | --- | --- | --- |
| Device pixel ratio | cap at 2 (already in `scene-view.ts`); drop to 1.5 if frame rate is not steady | [I] | Pixel count drives both fill cost and buffer memory; see "Canvas size" |
| All textures in GPU memory | 150–250 MiB, all GPU-compressed | [I] | No documented limit; well under the ~1.5 GB / 2 GB figures, which also have to hold JS, WASM and buffers |
| Page memory (JS heap + WASM + decoded files) | stay under about 500 MB | [I] | Same reasoning; the 1.5 GB "soft" limit is "somewhat lower" on phones with less RAM |
| Texture sizes | 2048² for large or close surfaces, 1024² for most objects, 512² for small ones; at most one 4096² atlas | [I] | 2048² at 8 bpp = 5.3 MiB; 4096² at 8 bpp = 21 MiB |
| Lightmaps | 1–2 atlases of 2048², stored 8 bpp compressed (5.3 MiB each) | [I] | An HDR lightmap that falls back to uncompressed half-float costs 43 MiB per 2048² |
| Triangles in view | 300k–500k; treat 1M as the ceiling | [T] | Meta recommends 750k–1M for Quest 2 (a 2020 phone chip, drawing two eyes at 72 Hz) |
| Draw calls per frame | 100–200; treat 300 as the ceiling | [T] | PlayCanvas: 100–200 for low-end mobile; A-Frame: under 300; Meta Quest 2: 80–600 |
| People | 6 skinned meshes, 10k–20k triangles each, one material each | [I] | 6 × 20k = 120k triangles, a quarter of the triangle budget; each person is at least one draw call, twice with a real-time shadow |
| Real-time shadows | at most one shadow-casting light, only for moving objects | [I] | Each shadow light draws the casters again |
| Image treatments | tone mapping: yes. MSAA 4× on the canvas: yes. Ambient occlusion: baked, not live. Depth of field and motion blur: no on phones | [V]+[I] | See "Image treatments" |
| Frame rate | design for 60 fps (16.6 ms per frame, 2 physics steps); must stay playable at 30 fps | [V]+[I] | iOS Low Power Mode holds pages at 30 fps on purpose |
| Download for the Scenario | 30–50 MB in total; every file under 50 MiB | [I] | 100 GB per month ÷ 40 MB ≈ 2,500 full loads per month |

## Memory

### iOS Safari: what is documented

Nothing official. Apple and WebKit publish no memory limit for web pages. What exists:

- **[V] WebKit engineer statement.** Simon Fraser (WebKit), August 2024: "WebContent processes on iPhone are subject to a 'soft' limit of around 1.5GB", they are "subject to getting killed by 'jetsam'", "you should design your web content to not exceed the 1.5GB limit", and "it will be somewhat lower on iPhone models with less RAM". The bug was closed as invalid, that is, working as designed. <https://bugs.webkit.org/show_bug.cgi?id=277848>
- **[V] Apple engineer statement.** In April 2026 an Apple "Frameworks Engineer" replied on the developer forum: "iPhones do indeed have stricter jetsam limits than iPads." <https://developer.apple.com/forums/thread/823061>
- **[V] The old canvas memory cap is gone.** Older WebKit refused new canvases once canvases together used more than a fixed amount ("Total canvas memory use exceeds the maximum limit (384 MB)"). That bug is closed as fixed (June 2023), and the current WebKit source no longer contains the check. <https://bugs.webkit.org/show_bug.cgi?id=195325>, <https://github.com/WebKit/WebKit/blob/main/Source/WebCore/html/HTMLCanvasElement.cpp>
- **[V] A page may have at most 16 live WebGL contexts** (4 in a worker); beyond that the oldest is lost. Not a concern for one canvas. <https://github.com/WebKit/WebKit/blob/main/Source/WebCore/html/canvas/WebGLRenderingContextBase.cpp>

### iOS Safari: what is only reported

- **[R]** iPhone 17 Pro (12 GB RAM), iOS 26.3–26.4.1: system log shows `com.apple.WebKit.WebContent ... exceeded mem limit: ActiveHard 2048 MB (fatal)`; the same content does not crash on iPads. <https://developer.apple.com/forums/thread/823061>
- **[R]** three.js forum, September 2025: an app that worked on iOS 18 crashes on iOS 26 when switching large models; the log shows "Memory Limits: active 2048 inactive 2048" and about 1.48 GB in use when killed. No answer from maintainers. <https://discourse.threejs.org/t/memory-limit-crash-on-ios-26/86978>
- **[R]** WebKit bug 300782 (open, unconfirmed): WebGL pages with many textures are killed under memory pressure and Safari reloads them, sometimes in a loop. A WebKit engineer answered only "This particular description sounds like a bug" and asked for a test case. <https://bugs.webkit.org/show_bug.cgi?id=300782>
- **[R]** WebKit bug 290623 (open): a reporter says WebGL sites using 500–800 MB of page memory run fine on an iPhone 13 mini unless the page is changed, after which the context is lost; a WebKit engineer commented "Seems to be out of memory error". <https://bugs.webkit.org/show_bug.cgi?id=290623>
- **[R]** The memory kills on iOS 26 mentioned in ADR 0002 are real but concern **WebGPU**: the GPU process was "killed by the system due to running out of memory" at "around ~650MB" because of a leak, fixed in WebKit in December 2025, with a follow-up leak still tracked in October 2026. This is the only number found for the process that holds GPU resources. <https://bugs.webkit.org/show_bug.cgi?id=303203>

What this means [I]: on iOS there are two processes that can be killed. The page process holds JavaScript, the WASM heap (Jolt) and downloaded files; the GPU process holds textures and buffers (the bugs above show WebGL and WebGPU memory growing in `com.apple.WebKit.GPU`: <https://bugs.webkit.org/show_bug.cgi?id=253172>). The limit of the GPU process is not documented anywhere I could find. Going by the reports above, a kill shows up as the page reloading, more often than as a WebGL "context lost" event.

### Android Chrome

- **[V] No documented memory limit for WebGL.** Chromium's GPU documentation says only: "on Android, the OS can kill the GPU process arbitrarily." <https://github.com/chromium/chromium/blob/main/content/browser/gpu/fallback.md>
- **[V] At most 8 live WebGL contexts on Android** (16 on desktop, 4 in a worker); beyond that: "Too many active WebGL contexts. Oldest context will be lost." <https://github.com/chromium/chromium/blob/main/content/renderer/webgraphicscontext3d_provider_impl.cc>, <https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/modules/webgl/webgl_rendering_context_base.cc>
- **[V] A hidden tab gives memory back.** When the page is hidden Chromium frees pooled buffers, asks the context to "aggressively free resources", and (behind feature flags) may discard the canvas back buffer and recreate it when the page is shown again. <https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/platform/graphics/gpu/drawing_buffer.cc>
- **[V] Running out of GPU memory can lose the context.** MDN's WebGL guidance, which applies to every browser: handle `webglcontextlost`, "which can be emitted when the GPU runs out of memory". <https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices>
- **[R]** A Unity forum thread (2020–2021) found WebAssembly memory could not grow past about 256 MB in Android Chrome, blamed on Chrome being a 32-bit app at the time; Unity lists it as fixed. Old, about WASM memory rather than textures, and read only through search-result summaries (the forum refused a direct fetch). <https://discussions.unity.com/t/android-chromium-unable-to-grow-allocated-memory-above-256mb-confirmed/818820>

three.js itself listens for `webglcontextlost` and logs "WebGLRenderer: Context Lost." [V] <https://github.com/mrdoob/three.js/blob/r188/src/renderers/WebGLRenderer.js>

### Canvas size and device pixel ratio

- **[V] iOS Safari: a canvas may have at most 8192 × 8192 = 67.1 million device pixels** (16384 × 16384 on other platforms). Above that: "Canvas area exceeds the maximum limit". <https://github.com/WebKit/WebKit/blob/main/Source/WebCore/html/CanvasBase.cpp>
- **[V] Chrome: the WebGL drawing buffer is clamped to the GPU's maximum texture size** in each direction. <https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/platform/graphics/gpu/drawing_buffer.cc>
- **[I]** A phone screen is nowhere near these limits. The iPhone 16 Pro Max screen is 2868 × 1320 = 3.8 million pixels (<https://support.apple.com/en-us/121032>). The real cost of pixel ratio is elsewhere:

| Buffer on a 2868 × 1320 screen | Pixel ratio 3 (3.79 MP) | Pixel ratio 2 (1.68 MP) |
| --- | --- | --- |
| One 8-bit colour buffer (4 bytes per pixel) | 14 MiB | 6 MiB |
| One half-float colour buffer (8 bytes per pixel) | 29 MiB | 13 MiB |
| Scene buffer, half-float, 4× MSAA, with depth, plus its resolved copy | about 200 MiB | about 90 MiB |
| The two half-float buffers `EffectComposer` always creates | 58 MiB | 26 MiB |

  All [I]: pixels × bytes per pixel × samples. Depth is counted at 4 bytes per sample, following MDN ("assume that the memory usage of depth and stencil formats is rounded up to the nearest four bytes"). Real drivers may differ.
- **[V]** The three.js manual recommends setting the drawing buffer size yourself and capping the number of pixels, because too many pixels "may lead to excessive GPU load, lower frame rates and high power consumption"; its example caps at 3840 × 2160. <https://github.com/mrdoob/three.js/blob/r188/manual/pages/responsive.html>
- **[T]** PlayCanvas: "Be careful when enabling 'Use Device Pixel Ratio'". <https://developer.playcanvas.com/user-manual/optimization/guidelines/>
- The game already caps the pixel ratio at 2 (`MAX_PIXEL_RATIO` in `src/game/scene-view.ts`). Keep it.

## Compression

### What three.js r188 loads on WebGL 2 [V]

`GLTFLoader` supports `KHR_texture_basisu` (KTX2), `EXT_meshopt_compression` and `KHR_meshopt_compression`, `KHR_draco_mesh_compression`, `KHR_mesh_quantization`, `EXT_texture_webp`, `EXT_texture_avif`, `EXT_mesh_gpu_instancing`. Each compressed format needs its decoder registered (`setKTX2Loader`, `setMeshoptDecoder`, `setDRACOLoader`). <https://github.com/mrdoob/three.js/blob/r188/examples/jsm/loaders/GLTFLoader.js>

### Textures: KTX2 with Basis Universal

A KTX2 texture stays compressed in GPU memory; a PNG, JPEG or WebP is fully unpacked.

- **[V]** three.js manual: "textures take width * height * 4 * 1.33 bytes of memory", whatever the size of the PNG or JPEG file. <https://github.com/mrdoob/three.js/blob/r188/manual/pages/textures.html>
- **[V]** Khronos artist guide: KTX "stays compressed when in memory"; its example model goes from 96 MB to 21 MB of GPU memory (file 13 MB → 10 MB); another saves "about 82% in GPU memory" with almost no change in file size. <https://github.com/KhronosGroup/3D-Formats-Guidelines/blob/main/KTXArtistGuide.md>
- **[V]** Two flavours (Basis Universal README): **ETC1S**, "roughly .3-3bpp low to medium quality"; **UASTC**, "8 bits/pixel ... high quality". <https://github.com/BinomialLLC/basis_universal/blob/master/README.md>
- **[V]** Khronos guidance: ETC1S for colour maps where small files matter (it "doesn't produce quality results on complex textures"); UASTC for normal maps and packed occlusion/roughness/metalness maps. <https://github.com/KhronosGroup/3D-Formats-Guidelines/blob/main/KTXArtistGuide.md>
- **[V]** Texture width and height must be multiples of 4; powers of two are advised; mipmaps should be in the file (a GPU-compressed texture cannot have them generated in the browser). <https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_texture_basisu/README.md>

What the phone's GPU actually receives, in three.js r188 [V] (<https://github.com/mrdoob/three.js/blob/r188/examples/jsm/loaders/KTX2Loader.js>):

| File contains | GPU supports ASTC (all target phones) | Otherwise |
| --- | --- | --- |
| UASTC | ASTC 4×4, 8 bpp | BC7 (desktop, 8 bpp), then ETC2, then uncompressed |
| ETC1S, no alpha | ETC2 RGB, 4 bpp | BC7 or BC1 on desktop |
| ETC1S with alpha | ETC2 RGBA, 8 bpp | BC7 or BC3 on desktop |
| UASTC HDR | ASTC HDR, 8 bpp, only if the browser reports the `hdr` ASTC profile | BC6H on desktop; otherwise **uncompressed half-float, 64 bpp** |

GPU memory per texture, with mipmaps [I] (pixels × bits per pixel × 1.33):

| Size | Uncompressed RGBA8 (PNG/JPEG/WebP) | 8 bpp (ASTC 4×4, ETC2 RGBA, BC7) | 4 bpp (ETC2 RGB) | Half-float RGBA |
| --- | --- | --- | --- | --- |
| 4096² | 85 MiB | 21 MiB | 11 MiB | 171 MiB |
| 2048² | 21 MiB | 5.3 MiB | 2.7 MiB | 43 MiB |
| 1024² | 5.3 MiB | 1.3 MiB | 0.7 MiB | 11 MiB |

So one PBR material with three 2048² maps costs 64 MiB uncompressed, 16 MiB as UASTC, or about 13 MiB with ETC1S colour and UASTC normal and ORM [I].

Support on phones:

- **[V]** ASTC is supported on Apple A8 and newer, Arm Mali-T620 and newer, Qualcomm Adreno 3xx and newer; ETC2 on anything with OpenGL ES 3.0. <https://github.com/KhronosGroup/3D-Formats-Guidelines/blob/main/KTXDeveloperGuide.md>
- **[V]** Google: ASTC on more than 80% and ETC2 on more than 95% of Google Play devices (another Google page says over 75% and over 90%). High-end phones of recent years are inside both. <https://developer.android.com/guide/playcore/asset-delivery/texture-compression>, <https://developer.android.com/games/optimize/textures>
- **[V]** In the browser these arrive through the `WEBGL_compressed_texture_astc` and `WEBGL_compressed_texture_etc` extensions, which three.js checks at run time. ASTC has `ldr` and `hdr` profiles; a browser may offer only `ldr`. <https://registry.khronos.org/webgl/extensions/WEBGL_compressed_texture_astc/>

### Geometry

- **Quantization (`KHR_mesh_quantization`)** [V]: a normal static PBR vertex shrinks from 48 bytes to 20 bytes by storing positions and UVs as 16-bit and normals and tangents as 8-bit numbers. This saves download **and** GPU memory. <https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_mesh_quantization/README.md>
- **Meshopt (`EXT_meshopt_compression`)** [V]: a ratified Khronos extension; works on top of quantized data; its decoders "run at ~1 GB/sec on modern desktop hardware" in the browser; it covers "point, line, and triangle geometry, morph targets, and animation data"; the data can go "directly into GPU storage". Vertex data shrinks "typically around 2-4x" compared with already quantized data. It is designed to be compressed again by the web server: "make sure that your content delivery method is configured to use deflate (gzip)". <https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Vendor/EXT_meshopt_compression/README.md>, <https://gltf-transform.dev/modules/functions/functions/meshopt>, <https://github.com/zeux/meshoptimizer/blob/master/README.md>, <https://github.com/zeux/meshoptimizer/blob/master/gltf/README.md>
- **Draco (`KHR_draco_mesh_compression`)** [V]: "can reduce the size of triangle geometry" (its description does not mention animation); its strongest setting has the "worst decompression speed"; it needs its own decoder, registered with `setDRACOLoader`. <https://gltf-transform.dev/modules/functions/functions/draco>, <https://github.com/google/draco/blob/main/README.md>
- **[I]** Geometry is small next to textures: 500k triangles with 20-byte vertices is roughly 10 MB of GPU memory, less than two uncompressed 1024² textures. Compress geometry for download size; compress textures for memory.
- **[I]** For this game Meshopt fits better than Draco: it also covers skinned and animated data, decodes faster, and the game's host does gzip `.glb` files (see "GitHub Pages").

### Free tools

| Tool | What it does | Licence | Source |
| --- | --- | --- | --- |
| glTF-Transform (CLI and library) | `optimize`, `meshopt`, `draco`, `quantize`, `simplify`, `weld`, `dedup`, `prune`, `resize`, `etc1s`, `uastc`, `join` ("Join meshes and reduce draw calls"), `instance`, `palette` | MIT | [V] <https://gltf-transform.dev/cli>, <https://github.com/donmccurdy/glTF-Transform/blob/main/LICENSE.md> |
| KTX-Software (`ktx create`, older `toktx`) | Makes KTX2 files (ETC1S, UASTC, mipmaps, Zstandard). glTF-Transform's `etc1s` and `uastc` commands call it and need version 4.4.0 or newer installed | Apache-2.0 | [V] <https://github.com/KhronosGroup/KTX-Software>, <https://github.com/donmccurdy/glTF-Transform/blob/main/packages/cli/src/transforms/toktx.ts> |
| gltfpack | One command: quantizes, merges meshes, simplifies (`-si`), Meshopt (`-c`, `-cc`), KTX2 textures (`-tc`) | MIT | [V] <https://meshoptimizer.org/gltf/> |
| Basis Universal (`basisu`) | The encoder underneath KTX2 | Apache-2.0 | [V] <https://github.com/BinomialLLC/basis_universal/blob/master/README.md> |

Caution [V]: gltfpack merges meshes and prunes the node tree by default; `-kn` is needed to "keep named nodes ... so that named nodes can be transformed externally". Anything physics moves must keep its own node. <https://meshoptimizer.org/gltf/>

## Budgets: triangles, draw calls, people

No browser or GPU maker publishes a triangle or draw-call limit for phones in the browser. Everything below is a rule of thumb or a reference point.

- **[T] Meta, Quest 2** (a standalone headset built on a phone-class chip that draws every frame twice, once per eye; this description is background knowledge, not re-checked for this note): 750k–1M triangles; 80–200 draw calls for a busy simulation, 200–300 medium, 400–600 light. Quest 3: 1.3M–1.8M triangles, 200–1000 draw calls. Meta calls these "internally-recommended ranges". <https://developers.meta.com/horizon/documentation/unity/unity-perf/>
- **[T] PlayCanvas** (a WebGL engine): "100-200 draw calls is a rough target for low end mobile devices"; "keep the number of dynamic rigid bodies in your scene to a minimum, particularly on mobile". <https://developer.playcanvas.com/user-manual/optimization/guidelines/>
- **[T] A-Frame** (built on three.js): draw calls, "rule of thumb, try to keep under 300 maximum". <https://aframe.io/docs/1.7.0/introduction/best-practices.html>
- **[V] Arm, via Android's guide**: no fixed number ("the maximum number of triangles you should use for a model varies based on the device and content"). Reference: Arm's "Armies" demo draws about 210,000 triangles per frame at about 30 fps, with its largest objects at about 3,000 triangles. Keep triangles above 10 pixels in area; put detail in normal maps; halve the triangles at each level of detail. The page gives no date or device for the demo; treat it as a floor, not a ceiling. <https://developer.android.com/games/optimize/geometry>
- **[V] Meta, WebXR**: "1000 individual triangles as unique draw calls would likely cause your app to run at less than 72 frames"; app logic over two milliseconds per frame "should be considered for optimization". <https://developers.meta.com/horizon/documentation/web/webxr-perf-workflow/>
- **[V] three.js manual**: about 19,000 separate objects ran "under 20fps" on the author's machine and at 60 fps after being merged into one geometry. Draw calls, not triangles, were the limit. <https://github.com/mrdoob/three.js/blob/r188/manual/pages/optimize-lots-of-objects.html>

Ways to cut draw calls in three.js r188 [V]: merged geometry, `InstancedMesh`, `BatchedMesh`. <https://threejs.org/docs/pages/InstancedMesh.html>, <https://threejs.org/docs/pages/BatchedMesh.html>

To measure rather than guess [V]: `renderer.info` reports draw calls, triangles, and the number of textures and geometries per frame. <https://threejs.org/docs/pages/WebGLRenderer.html>

### Skinned people

- **[V]** In three.js r188 skinning runs on the GPU: each vertex blends 4 bones, read from a float texture holding 4 pixels per bone (a 16×16 texture holds 64 bones, 32×32 holds 256). <https://github.com/mrdoob/three.js/blob/r188/src/objects/Skeleton.js>, <https://github.com/mrdoob/three.js/blob/r188/src/renderers/shaders/ShaderChunk/skinning_pars_vertex.glsl.js>
- **[I]** So bone count is not the constraint for six people. The costs are: one draw call per person per material (skinned meshes cannot be merged), the same again for each real-time shadow, and updating and uploading the bone matrices each frame on the CPU.
- **[T]** PlayCanvas notes that in its own engine each skinned mesh also costs a bounding-box update every frame. <https://developer.playcanvas.com/user-manual/optimization/guidelines/>
- **[I]** Six people at 10k–20k triangles each, one material each, is 60k–120k triangles and 6 draw calls (12 with shadows): comfortably inside the budget. No source gives a measured limit for skinned characters in a phone browser.

### Lightmaps

- **[V]** three.js expects a lightmap to be a float texture: "Most `lightMap` textures ... use float-type formats such as `.exr` or `.hdr`". It uses the first UV set unless `texture.channel` says otherwise. <https://github.com/mrdoob/three.js/blob/r188/src/materials/MeshStandardMaterial.js>
- **[I]** That is the expensive case in the table above: a 2048² half-float lightmap costs 43 MiB with mipmaps (32 MiB without), a 4096² one 171 MiB. Two ways down: store it as KTX2 UASTC HDR, which stays at 8 bpp (5.3 MiB per 2048²) but only if the phone's browser offers the ASTC `hdr` profile; or store it as an ordinary 8-bit texture with a brightness scale (`lightMapIntensity`), compressed as UASTC, also 5.3 MiB, at the price of a limited brightness range.
- **[V]** For objects that move, r188 ships `LightProbeGridWebGL`: a grid of light probes stored in one small half-float 3D texture (seven sub-volumes of the grid size). <https://threejs.org/docs/pages/LightProbeGridWebGL.html>, <https://github.com/mrdoob/three.js/blob/r188/examples/jsm/lighting/LightProbeGridWebGL.js>
- **[I]** Its memory is negligible: a 16 × 4 × 16 grid is about 16 × 4 × 7 × 18 × 8 bytes, under 0.1 MiB. Its per-pixel cost on a phone is not documented.
- No source gives a recommended lightmap resolution for phones; the "1–2 atlases of 2048²" above is sized from memory alone.

### The physics share of the frame

- **[I]** At 120 physics steps per second of game time, a 60 fps frame runs 2 steps and a 30 fps frame runs 4. Nothing published tells how long a Jolt WASM step takes on a phone for this scene; it has to be measured in the game.
- **[V]** iOS holds pages at 30 fps in Low Power Mode on purpose (WebKit engineer: "This is intentional"), and also when "the device is busy, warm, or low in memory". <https://bugs.webkit.org/show_bug.cgi?id=215745>
- **[R]** Whether Safari on iPhone ever delivers more than 60 fps to a page is unsettled; the WebKit bug asking for 120 Hz is still open. Design for 60. <https://bugs.webkit.org/show_bug.cgi?id=173434>

## Image treatments in three.js r188 on WebGL 2

Every extra full-screen pass reads and writes every pixel once more, and usually needs one more screen-sized buffer (sizes in "Canvas size"). On a phone the pixel count is high and memory bandwidth is the scarce resource, so passes are expensive in a way they are not on desktop.

| Treatment | What three.js r188 offers for `WebGLRenderer` | Cost | Verdict for phones |
| --- | --- | --- | --- |
| Tone mapping | Drawing straight to the canvas (the default 8-bit output): done inside each material's shader, no extra pass. With `outputBufferType: HalfFloatType`: the scene goes to a half-float buffer and one extra full-screen pass applies it [V] | Default path: next to nothing. Half-float path: one pass plus the buffers in the table above [I] | Use the default path |
| MSAA on the canvas | `antialias: true` asks the browser for a multisampled canvas; Chrome's default is 4 samples and it has an implicit-resolve mode [V] | Lowest-cost anti-aliasing available [I] | Use (already on) |
| MSAA on a render target | `samples` on `WebGLRenderTarget`; three.js allocates a multisampled buffer and copies it into a normal texture, unless the `WEBGL_multisampled_render_to_texture` extension is present [V] | Memory × number of samples, plus a copy every frame [I] | Avoid unless post-processing is needed |
| FXAA | `FXAAPass`: one full-screen pass [V] | One pass | Only if post-processing is already in use |
| SMAA | `SMAAPass`: three passes and two more half-float buffers [V] | Three passes, two buffers | Prefer canvas MSAA |
| Supersampling | `SSAARenderPass` renders the scene 2^n times per frame (default 16) [V] | Many times the whole frame | No |
| Ambient occlusion | **None.** `GTAOPass`, `SAOPass` and `SSAOPass` were removed in r188; the replacements work only with `WebGPURenderer` [V] | — | Bake it into the lightmaps and ORM maps |
| Depth of field | `BokehPass`: draws the **whole scene a second time** with a depth material into a half-float buffer, then one full-screen pass [V] | Doubles draw calls and vertex work, plus a buffer and a pass | No on phones; perhaps on desktop or for still moments |
| Motion blur | **None** for `WebGLRenderer`; exists only for `WebGPURenderer` [V] | — | No |
| Temporal anti-aliasing | `TAARenderPass` was removed in r188 [V] | — | No |

Sources [V]:

- Output path, tone mapping and `setEffects`: <https://github.com/mrdoob/three.js/blob/r188/src/renderers/webgl/WebGLOutput.js>, <https://github.com/mrdoob/three.js/blob/r188/src/renderers/WebGLRenderer.js>
- Multisampled render targets: <https://github.com/mrdoob/three.js/blob/r188/src/renderers/webgl/WebGLTextures.js>
- Chrome's 4-sample default and implicit-resolve mode: <https://github.com/chromium/chromium/blob/main/third_party/blink/public/platform/web_graphics_context_3d_provider.h>, <https://github.com/chromium/chromium/blob/main/content/renderer/webgraphicscontext3d_provider_impl.cc>
- `EffectComposer` (two half-float buffers at full pixel ratio): <https://github.com/mrdoob/three.js/blob/r188/examples/jsm/postprocessing/EffectComposer.js>
- Passes: <https://github.com/mrdoob/three.js/tree/r188/examples/jsm/postprocessing> (`BokehPass.js`, `SMAAPass.js`, `FXAAPass.js`, `SSAARenderPass.js`)
- Removals in r188 ("`GTAOPass`, `SAOPass`, `SSAOPass` ... have been removed", "`TAARenderPass` has been removed", "`SSRPass` ... removed"): <https://github.com/mrdoob/three.js/wiki/Migration-Guide>
- Where the replacements live (WebGPU only): <https://github.com/mrdoob/three.js/tree/r188/examples/jsm/tsl/display>

Third-party options, both free:

- **pmndrs/postprocessing** (Zlib licence; SSAO, depth of field, bloom, anti-aliasing; merges effects into fewer passes; no motion blur). **Its current version 6.39.6 declares `three >= 0.168.0 < 0.188.0`, which excludes the r188 this project uses** [V]. <https://github.com/pmndrs/postprocessing/blob/main/package.json>, <https://github.com/pmndrs/postprocessing/blob/main/README.md>
- **N8AO** (CC0; ambient occlusion; declares `three >= 0.137`). Its README labels the "Performance" and "Low" modes for mobile and high-end mobile, and says half resolution gives "generally 2x-4x". Its timings (0.7 ms at 1080p) were taken on an Apple M5 Max laptop, not a phone [V for what the README says; not tested with r188]. <https://github.com/N8python/n8ao/blob/master/README.md>

General advice from the platform owner [V]: on mobile, "instead of calculating effects like ambient occlusion or specular highlighting at runtime, consider 'baking' them". <https://developer.android.com/games/optimize/textures>

Texture filtering is also an image cost [V]: "Increasing anisotropic levels beyond 2x is extremely costly"; "texture filtering may account for up to half of the total GPU energy consumption". <https://developer.android.com/games/optimize/textures>

## GitHub Pages

- **[V]** "Published GitHub Pages sites may be no larger than 1 GB." Source repositories "have a recommended limit of 1 GB". "A soft bandwidth limit of 100 GB per month." Deployments "will timeout if they take longer than 10 minutes". Rate limits may apply (HTTP 429). <https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits>
- **[V]** The limit of 10 builds per hour "does not apply if you build and publish your site with a custom GitHub Actions workflow", which is what `.github/workflows/publish.yml` does. Same page.
- **[V]** Files: Git warns above 50 MiB; "GitHub blocks files larger than 100 MiB". Repositories: "ideally less than 1 GB, and less than 5 GB is strongly recommended". <https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github>
- **[V]** "Git LFS cannot be used with GitHub Pages sites." <https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-git-large-file-storage>
- **[V]** The free plan's Git LFS allowance is 10 GiB of storage and 10 GiB of bandwidth per month; over the bandwidth, LFS is disabled until the next month. <https://docs.github.com/en/billing/concepts/product-billing/git-lfs>
- **[V]** The Pages upload action accepts an archive "under 10GB in size (we recommend under 1 GB!)" and warns that anything above the official 1 GB is "not guaranteed to succeed". <https://github.com/actions/upload-pages-artifact/blob/main/README.md>
- **[I]** Because this project publishes the `dist` folder from a workflow, an LFS file fetched during the build (`actions/checkout` has an `lfs` option: <https://github.com/actions/checkout/blob/main/README.md>) would end up on the site. GitHub does not document this as supported, and every build would spend LFS bandwidth. Not needed: compressed assets fit well under the plain 50 MiB file size.
- **[I]** Git keeps every version of a binary file for ever. Re-exporting a 20 MB model ten times adds 200 MB to the repository, against a recommended 1 GB. Commit compressed assets, and commit them rarely.
- **Observed, not documented** (headers of a site served by GitHub Pages, checked 2026-12-27): `.glb`, `.bin`, `.wasm` and `.js` files are sent gzip-compressed; `.ktx2` files are not; everything has `cache-control: max-age=600`, so browsers re-check files after ten minutes. Meshopt's reliance on gzip is therefore satisfied for `.glb`. KTX2 files are already compressed inside (ETC1S always; UASTC only if Zstandard is switched on when encoding).

## Open points

Could not be verified from sources:

1. **The GPU-process memory limit on iOS**, where textures live. Not documented. The only figure found is one report of a kill near 650 MB, caused by a WebGPU leak.
2. **Any memory limit at all for Android Chrome.** Nothing documented and no engineer statement found.
3. **Which compressed-texture extensions the target phones' browsers really offer.** Khronos lists the GPUs as supporting ASTC and ETC2, but I did not confirm on a device that Safari and Chrome expose `WEBGL_compressed_texture_astc` and `WEBGL_compressed_texture_etc`, nor whether they offer the ASTC `hdr` profile. Without `hdr`, an HDR (UASTC HDR) lightmap is unpacked to half-float and costs 8 times more memory. This decides the lightmap format. A one-line check on each phone settles it.
4. **The maximum texture size on the target phones.** Read `renderer.capabilities.maxTextureSize` on the devices before planning any 4096² atlas.
5. **Which iOS release first shipped the 8192 × 8192 canvas limit and the removal of the old canvas memory cap.** Both are verified in current WebKit source, not tied to a release. Irrelevant at phone screen sizes.
6. **Whether N8AO, or any ambient-occlusion pass, runs on three.js r188** with `EffectComposer` or the new `renderer.setEffects()`. pmndrs/postprocessing declares that it does not support r188.
7. **Frame rate above 60 fps in Safari on iPhone.** Unsettled in the WebKit tracker.
8. **GitHub Pages compression and caching headers** are observed behaviour, not a documented promise.
9. **Arm's own geometry guide** could not be opened (the page returned only a title); its content is cited through Android's guide, which reproduces it.

Only measuring on a real phone can settle:

1. How much texture memory survives on the owner's iPhone and Android phone: load the scene, switch apps and come back, play several Attempts in a row, and watch for a page reload or a lost context.
2. The time one Jolt step takes for the real crossroads (six ragdolls, vehicles, street objects) on each phone, and so how much of the 16.6 ms frame is left for drawing.
3. Whether 60 fps holds at pixel ratio 2 with canvas MSAA, or whether 1.5 is needed; and what Low Power Mode (30 fps, 4 physics steps per frame) feels like.
4. The real cost of each draw call in Safari and in Chrome on the phones: the 100–200 budget is borrowed from other engines and devices.
5. Heat: a scene that holds 60 fps for one minute may not hold it after ten. iOS throttles when "the device is busy, warm, or low in memory".
6. ETC1S quality on the chosen photorealistic colour maps: Khronos warns it is weak on complex textures; the alternative, UASTC, costs twice the GPU memory of opaque ETC1S and larger files.
