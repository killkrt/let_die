# Baked light by script

Research ticket for the milestone 2 spec (photorealistic crossroads). Date: 2026-12-27.

**Question.** Can an agent assemble the scene and compute its lighting entirely through scripts, and how do objects that physics moves get lit?

**Versions this applies to.** three.js `0.188.0` (r188, the version locked in `package-lock.json`), Blender `5.3.0` (the build installed on the owner's Mac), WebGL 2.

**How to read the evidence marks.**

- **[S]** read on a primary source (documentation, specification or source code); the link follows.
- **[M]** measured on the owner's machine (Apple M4, 10-core GPU, 24 GB) with Blender 5.3.0 run as `Blender --background --factory-startup --python script.py`, in throwaway scripts outside the repository.
- **[I]** inferred from the above; not confirmed by a source or a test. Everything marked [I] is repeated in "Open points".

Note on sources: `docs.blender.org` refuses automated readers (HTTP 403), so the Blender manual was read from its source files in the official manual repository, and operator signatures were read from the installed Blender itself. three.js source was read from the published `three@0.188.0` package; links point to the same files at tag `r188`.

## Answer in brief

1. **Yes, the whole bake pipeline runs by script, without the Blender interface.** Importing glTF, FBX, USD and OBJ, placing objects, making a second UV set, packing every object into one shared atlas, baking with Cycles on the Metal GPU, saving the lightmap as EXR/HDR and exporting GLB all finished in background mode on this machine [M].
2. **Bake time is not a problem at this scale.** A toy crossroads (22 simple objects, one 2048x2048 lightmap, 256 samples) baked in 70 s on the M4 GPU; a 1024x1024 map at 64 samples in 21 s. The first GPU run ever costs about 3 extra minutes, once [M]. Real assets will be slower; only a prototype gives the real figure.
3. **Cycles denoising only works for the "Combined" bake type**, not for the "Diffuse" lighting-only bake that a lightmap wants [S][M]. Plan on more samples, or on a denoise step outside the bake.
4. **three.js reads the lightmap from the second UV set only if told to**: `lightMap.channel = 1` (default is 0). The texture is linear HDR (`.exr`, `.hdr` or KTX2), used as is [S].
5. **glTF cannot carry a lightmap.** No core property and no registered extension exists. The GLB carries the second UV set (`TEXCOORD_1`); the lightmap travels as a side file and is attached in code [S][M].
6. **A Cycles "Diffuse, direct + indirect, no colour" bake needs `lightMapIntensity = Math.PI`** to show the same brightness in three.js (Cycles stores irradiance divided by pi; three.js expects irradiance) [M][S][I].
7. **`LightProbe` is gone in r188.** It is deprecated and no longer lights anything. Its replacement is `LightProbeGridWebGL`, a 3D grid of probes (an irradiance volume) that works on WebGL 2 and is baked in the browser from the scene itself. The ADR sentence "lit by light probes" must be read as "lit by a light probe grid and/or an environment map" [S].
8. **three.js adds its light sources together and never swaps one for another.** Lightmap, environment map and probe grid all add diffuse light to the same surface; real-time shadows only darken real-time lights, never the lightmap. Any light present in two carriers is counted twice, and a moving object cannot cast a shadow into baked sunlight. The spec must decide which carrier holds which light [S].
9. **Ground contact for moving objects** has three ready examples: a real shadow map, contact shadows (depth rendered from below and blurred), and a flat blob texture. Which one looks right next to a baked lightmap needs a prototype [S][I].
10. **No free tool is clearly better than Blender for scripting the bake.** three.js r188 ships its own lightmap baker, but it needs WebGPU and ignores texture maps [S].

## 1. Assembling and baking with Blender, no interface

### What works by script

| Step | How | Evidence |
| --- | --- | --- |
| Run without interface | `blender --background --python file.py`; arguments for Cycles go after `--`, e.g. `--cycles-device METAL` | [S] `Blender --help` of 5.3.0; [manual source](https://projects.blender.org/blender/blender-manual/raw/branch/main/manual/advanced/command_line/arguments.rst) |
| Import assets | `bpy.ops.import_scene.gltf`, `bpy.ops.wm.fbx_import` (and the older `import_scene.fbx`), `bpy.ops.wm.usd_import`, `bpy.ops.wm.obj_import` all returned `FINISHED` in background mode | [M] |
| Place objects | plain property writes (`obj.location`, `obj.rotation_euler`, `obj.scale`); `bpy.ops.object.transform_apply` | [M] |
| Second UV set | `mesh.uv_layers.new(name="Lightmap")`, then in edit mode `bpy.ops.uv.smart_project(...)` | [M] |
| One shared atlas | with all static meshes selected and in edit mode together, `bpy.ops.uv.pack_islands(margin=..., rotate=True)` packed 22 objects into one 0..1 square with no texel claimed by two objects | [M] |
| Alternative unwrap | `bpy.ops.uv.lightmap_pack(PREF_PACK_IN_ONE=True, ...)` also ran. The manual: it "places each selected face separately on the UV map", and with *Share Texture Space* "the UV maps won't overlap each other, so that you can later use the same lightmap texture for all the meshes" | [M]; [S] [manual source](https://projects.blender.org/blender/blender-manual/raw/branch/main/manual/modeling/meshes/editing/uv.rst) |
| Bake target | a float image (`bpy.data.images.new(..., float_buffer=True)`) set on an Image Texture node that is the *active, selected* node of every material. The manual: "If a material does not contain an active and selected image texture node, nothing will be baked for this material" | [M]; [S] [manual source](https://projects.blender.org/blender/blender-manual/raw/branch/main/manual/render/cycles/baking.rst) |
| Bake | `bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT','INDIRECT'}, uv_layer='Lightmap', margin=4, use_clear=False)` | [M]; operator signature read from Blender 5.3.0 |
| GPU | `prefs.compute_device_type = 'METAL'`, enable the device, `scene.cycles.device = 'GPU'`. Blender lists "Apple M4 (GPU - 10 cores)" as a Metal device. The manual: "Metal for GPU acceleration is supported on Apple computers with Apple Silicon"; "GPU accelerated ray-tracing and denoising is available on Apple Silicon" | [M]; [S] [manual source](https://projects.blender.org/blender/blender-manual/raw/branch/main/manual/render/cycles/gpu_rendering.rst) |
| Hide moving objects | `obj.hide_render = True` before the bake | [M] (bake ran with one object hidden this way; its absence from the lightmap was not checked by eye) |
| Save the lightmap | `image.file_format = 'OPEN_EXR'` or `'HDR'`, `image.save()` | [M] |
| Export | `bpy.ops.export_scene.gltf(..., export_format='GLB')`; every mesh came out with `TEXCOORD_0` and `TEXCOORD_1` | [M] |

Facts about the bake itself:

- "Cycles uses the render settings (samples, bounces, ...) for baking." [S] [manual source](https://projects.blender.org/blender/blender-manual/raw/branch/main/manual/render/cycles/baking.rst)
- Bake type *Diffuse* with *Color* off gives "the direct and/or indirect contributions in gray-scale", that is, the light without the surface colour. Bake type *Combined* "bakes all materials, textures, and lighting except specularity". [S] same page
- The margin fills the gaps around UV islands: "This is important to avoid discontinuities at UV seams, due to texture filtering and mip-mapping." Two methods: *Extend* and *Adjacent Faces*. [S] same page
- Blender bakes the selected objects **one after another**, each as its own render job. When more than one object is selected, "clear image" is switched off automatically, which is what lets many objects share one atlas. [S] [object_bake_api.cc](https://github.com/blender/blender/blob/blender-v5.3-release/source/blender/editors/object/object_bake_api.cc) (loop over `selected_objects`); [M] 22 objects gave 22 "Baking map saved" messages

### Denoising: only for "Combined"

- The Cycles bake code switches the denoiser off when the baked pass does not support it: "Disable denoiser if the pass does not support it." [S] [session.cpp](https://github.com/blender/blender/blob/blender-v5.3-release/intern/cycles/blender/session.cpp)
- Only the combined pass (and the shadow-catcher passes) are marked as supporting denoising; the diffuse passes are not. [S] [pass.cpp](https://github.com/blender/blender/blob/blender-v5.3-release/intern/cycles/scene/pass.cpp)
- Confirmed by test at 16 samples, 1024x1024: with a *Diffuse* bake, denoise on and off gave the same noise figure (0.105 both) and byte-identical file sizes; with a *Combined* bake the noise figure fell from 0.121 to 0.031, and the bake took 71 s instead of 15 s. [M]
- A *Combined* bake always includes the surface colour (albedo 0.5 gave exactly half the value of the no-colour diffuse bake), so it is not a drop-in lightmap: the colour would be applied twice in three.js. [M]

Ways around it, none tested: more samples (the noise figure fell from 0.105 at 16 samples to 0.052 at 64 on the 1024x1024 map, and was 0.022 at 256 samples on the 2048x2048 map [M]); bake *Combined* denoised and divide by a *Diffuse Color* bake [I]; denoise the saved image in a second scripted step [I].

### Bake times measured on the owner's Mac

Test scene: ground plane 60 m wide, 4 box "buildings", 17 small cylinders (22 meshes), sun plus sky texture, all in one atlas, bake type Diffuse (direct + indirect, no colour), adaptive sampling off. This is far simpler than real assets (no image textures, few triangles), so read these as a floor, not a forecast. [M]

| Device | Lightmap | Samples | Bake time |
| --- | --- | --- | --- |
| GPU (Metal) | 1024x1024 | 16 | 12.4 s |
| GPU (Metal) | 1024x1024 | 64 | 20.9 s |
| GPU (Metal) | 2048x2048 | 256 | 70.4 s |
| CPU | 1024x1024 | 64 | 23.3 s |

- UV unwrap plus packing of the 22 objects: about 3 s. [M]
- **First GPU run ever: 212 s for the whole script against 25 s for the identical second run.** The roughly 3 extra minutes are a one-off. [M] The likely cause is Cycles compiling its Metal kernels and caching them; a Blender bug report is titled "Loading render kernels time increase from 20s to 6m45s (Apple Metal)" ([issue 100102](https://projects.blender.org/blender/blender/issues/100102), title only: the page could not be opened). [I]
- At small sizes GPU and CPU are close (20.9 s against 23.3 s). The 16- and 64-sample runs suggest roughly 0.4 s of fixed cost per object, which matters once the scene has hundreds of objects. [I] from two measurements
- Sizes on disk: 2048x2048 EXR 50 MB (as saved by default), Radiance HDR 11.5 MB. [M]

### What still needs a hand, or care

- **Judging the picture.** The script cannot tell whether the result looks right; that stays with the owner (already decided).
- **Units.** See section 2: a Cycles lighting bake is not in the units three.js expects.
- **Texel density.** Object scale must be applied before unwrapping, or big and small objects get the same share of the atlas (`transform_apply` in the script). [I]
- **Unwrap quality.** Smart UV Project "is a good method for, say, mechanical objects or architecture" ([manual source](https://projects.blender.org/blender/blender-manual/raw/branch/main/manual/modeling/meshes/editing/uv.rst)) [S]. On organic or very detailed meshes it makes many small islands, which waste atlas space on margins and multiply seams. [I]
- **Material fidelity after import.** glTF assets map cleanly to Blender's Principled shader; FBX and OBJ materials may need fixing by script before the bounce colours are right. [I]
- **Deprecation noise.** `Material.use_nodes` and `World.use_nodes` print "expected to be removed in Blender 6.0" in 5.3. [M]
- **Heat.** The Mac has no fan; long bakes may slow down as it warms up. Not measured. [I]

## 2. Getting the lightmap into three.js on WebGL 2

### Which UV set

- `Texture.channel`: "Lets you select the uv attribute to map the texture to. `0` for `uv`, `1` for `uv1`, `2` for `uv2` and `3` for `uv3`." Default `0`. [S] [Texture.js](https://github.com/mrdoob/three.js/blob/r188/src/textures/Texture.js)
- `lightMap`: "Uses `uv` by default, set Texture#channel to use a different set of UVs." [S] [MeshStandardMaterial docs](https://threejs.org/docs/pages/MeshStandardMaterial.html)
- `GLTFLoader` maps `TEXCOORD_0` to `uv` and `TEXCOORD_1` to `uv1`. [S] [GLTFLoader.js](https://github.com/mrdoob/three.js/blob/r188/examples/jsm/loaders/GLTFLoader.js)
- So: `lightMap.channel = 1`. Since r151 "`aoMap` and `lightMap` no longer use `uv2`"; older tutorials that say "the lightmap uses the second UV set automatically" are out of date. [S] [Migration guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide)

### How `lightMap`, `lightMapIntensity` and `aoMap` behave

- The shader reads the texel and adds it to the surface's incoming diffuse light: `lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity; irradiance += lightMapIrradiance;`. There is no decoding step (no RGBM, RGBE or similar): the texel is used as is. [S] [lights_fragment_maps.glsl.js](https://github.com/mrdoob/three.js/blob/r188/src/renderers/shaders/ShaderChunk/lights_fragment_maps.glsl.js)
- That incoming light is then multiplied by the surface colour divided by pi (`BRDF_Lambert` is `RECIPROCAL_PI * diffuseColor`). So the lightmap must hold light *without* surface colour. [S] [common.glsl.js](https://github.com/mrdoob/three.js/blob/r188/src/renderers/shaders/ShaderChunk/common.glsl.js), [lights_physical_pars_fragment.glsl.js](https://github.com/mrdoob/three.js/blob/r188/src/renderers/shaders/ShaderChunk/lights_physical_pars_fragment.glsl.js)
- The lightmap only feeds diffuse light. Reflections still come from the environment map. [S] same shader file
- `aoMap` uses the red channel and scales all indirect light (diffuse and reflections), not real-time lights. It also defaults to `uv`. [S] [aomap_fragment.glsl.js](https://github.com/mrdoob/three.js/blob/r188/src/renderers/shaders/ShaderChunk/aomap_fragment.glsl.js)
- Documented colour space: "`lightMap` represents pre-baked illuminance data ... Most `lightMap` textures set `texture.colorSpace = LinearSRGBColorSpace` and use float-type formats such as `.exr` or `.hdr`." `aoMap` "must have `texture.colorSpace = NoColorSpace` (default)". [S] [MeshStandardMaterial docs](https://threejs.org/docs/pages/MeshStandardMaterial.html); same guidance in the [colour management manual](https://threejs.org/manual/pages/color-management.html)

### Matching Cycles brightness

- A Cycles *Diffuse* bake without colour returns irradiance divided by pi: a sun of strength 1.0 straight down gave 0.3183 (= 1/pi); a uniform white sky of strength 1.0 gave 1.0. [M]
- three.js treats the texel as irradiance and divides by pi itself (above). [S]
- Therefore `lightMapIntensity = Math.PI` should reproduce the Cycles brightness, and a Blender sun of strength S should match a three.js `DirectionalLight` of intensity S. [I], to be confirmed by eye in a prototype

### Can the glTF file carry the lightmap?

- No. Core glTF materials have base colour, metallic-roughness, normal, occlusion and emissive textures only; the word "lightmap" does not appear in the specification. [S] [glTF 2.0 specification source](https://github.com/KhronosGroup/glTF/blob/main/specification/2.0/Specification.adoc)
- The Khronos extension registry lists no lightmap extension. The nearest, `EXT_lights_image_based`, describes one environment light for the whole scene (a cubemap plus 9 spherical-harmonic coefficients), not per-surface baked light. [S] [registry](https://github.com/KhronosGroup/glTF/blob/main/extensions/README.md), [EXT_lights_image_based](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Vendor/EXT_lights_image_based/README.md)
- three.js `GLTFLoader` r188 has no lightmap extension in its supported list. [S] [GLTFLoader.js](https://github.com/mrdoob/three.js/blob/r188/examples/jsm/loaders/GLTFLoader.js)
- What glTF *can* carry: the second UV set (any `TEXCOORD_n`; each texture names its set through `texCoord`), and an **occlusion** texture, which three.js loads as `aoMap` with the right UV channel. [S] specification, section "Occlusion Texture"; `GLTFLoader.js`
- Blender's exporter writes a baked occlusion map only through a special `glTF Material Output` node group, and warns that exporting textures not used by a material "is not standard and needs an external extension". [S] [glTF add-on docs](https://github.com/KhronosGroup/glTF-Blender-IO/blob/main/docs/blender_docs/scene_gltf2.rst)
- **Practical route:** GLB with two UV sets, plus the lightmap as a side file, attached in code after loading. If several atlases are used, the atlas name can ride in Blender custom properties, which the exporter writes as glTF `extras` and `GLTFLoader` copies to `userData`. [S] for each piece ([GLTFLoader.js](https://github.com/mrdoob/three.js/blob/r188/examples/jsm/loaders/GLTFLoader.js) `assignExtrasToUserData`; exporter option `export_extras`), [I] for the combination

### File format and compression

- Loaders shipped with r188: `EXRLoader` (default half float), `HDRLoader` (the former `RGBELoader`, renamed in r180), `UltraHDRLoader` (JPEG with gain map), `KTX2Loader`. [S] [loaders folder](https://github.com/mrdoob/three.js/tree/r188/examples/jsm/loaders), [Migration guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide)
- WebGL 2 filters half-float textures smoothly without any extension. [S] [MDN](https://developer.mozilla.org/en-US/docs/Web/API/OES_texture_half_float_linear)
- Uncompressed cost in GPU memory: 2048 x 2048 x 8 bytes = 33.5 MB for one RGBA half-float lightmap, before mipmaps. (Arithmetic.)
- `KTX2Loader` supports Basis "UASTC HDR". On a device with ASTC HDR it uses the data directly; with BC6H support it transcodes to BC6H; otherwise it falls back to **uncompressed RGBA half float**. [S] [KTX2Loader.js](https://github.com/mrdoob/three.js/blob/r188/examples/jsm/loaders/KTX2Loader.js)
- The free Basis Universal encoder turns `.exr`/`.hdr` into such a KTX2 file (`basisu x.exr`), Apache 2.0 licence. [S] [basis_universal](https://github.com/BinomialLLC/basis_universal)

### Known pitfalls

- **Seams.** Light bleeds across island borders when the texture is filtered or mipmapped; the bake margin exists for this (Blender manual, above). three.js's own baker asks for "at least three texels of padding" between charts. [S] [LightMapper.js](https://github.com/mrdoob/three.js/blob/r188/examples/jsm/lighting/LightMapper.js)
- **Double counting.** See section 3: the lightmap is added on top of the environment map's diffuse light and of the probe grid. [S]
- **Colour baked twice.** A *Combined* bake includes surface colour; three.js multiplies by surface colour again. [M][S]
- **Wrong UV set.** Forgetting `channel = 1` silently samples the lightmap with the first UV set. [S]
- **Block compression of HDR lightmaps** on phones depends on the ASTC HDR profile being exposed to WebGL; where it is not, the texture is uncompressed. Which target phones expose it was not checked. [I]

## 3. Lighting objects that physics moves

### What three.js r188 offers on WebGL 2

**`LightProbe` no longer works.** "Light probes are no longer evaluated by `WebGLRenderer` or `WebGPURenderer`, so adding one to a scene has no effect. Use LightProbeGrid or Scene#environment instead." Deprecated since r188, together with `LightProbeGenerator` and `LightProbeHelper`. [S] [LightProbe.js](https://github.com/mrdoob/three.js/blob/r188/src/lights/LightProbe.js), [Migration guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide)

**Environment map (PMREM).** `Scene.environment` "sets the environment map used for image-based lighting of MeshStandardMaterial and MeshPhysicalMaterial"; `Scene.environmentIntensity` scales it. It gives both diffuse light and reflections. It is one map for the whole scene, so it does not change as an object moves (a truck driving into a building's shade stays as bright). [S] [Scene.js](https://github.com/mrdoob/three.js/blob/r188/src/scenes/Scene.js), [envmap_physical_pars_fragment.glsl.js](https://github.com/mrdoob/three.js/blob/r188/src/renderers/shaders/ShaderChunk/envmap_physical_pars_fragment.glsl.js); the last sentence is [I]

**Light probe grid (irradiance volume): `LightProbeGridWebGL`.** An add-on with built-in support in the WebGL renderer's shaders. It got this name in r186 (before: `LightProbeGrid`). [S] [Migration guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide)

- "A 3D grid of L2 Spherical Harmonic irradiance probes that provides position-dependent diffuse global illumination. Note that this class can only be used with WebGLRenderer." [S] [docs](https://threejs.org/docs/pages/LightProbeGridWebGL.html), [source](https://github.com/mrdoob/three.js/blob/r188/examples/jsm/lighting/LightProbeGridWebGL.js)
- It is filled **in the browser**: `bake(renderer, scene, options)` "bakes probes by rendering cubemaps at each probe position" (default 8x8 pixels per face), all on the GPU. Extra passes add bounces. A range of probes can be baked per call, to spread the work over frames. [S] same
- The shader samples the grid per pixel at the pixel's world position, so a moving object picks up the light of the place it is in. [S] [lightprobes_pars_fragment.glsl.js](https://github.com/mrdoob/three.js/blob/r188/src/renderers/shaders/ShaderChunk/lightprobes_pars_fragment.glsl.js), [lights_fragment_begin.glsl.js](https://github.com/mrdoob/three.js/blob/r188/src/renderers/shaders/ShaderChunk/lights_fragment_begin.glsl.js)
- It gives diffuse light only; reflections still need the environment map. [S] same shader files
- Official examples: [webgl_lightprobes](https://threejs.org/examples/webgl_lightprobes.html), `webgl_lightprobes_complex`, and [webgl_lightprobes_sponza](https://github.com/mrdoob/three.js/blob/r188/examples/webgl_lightprobes_sponza.html), which bakes 4 probes per frame at 32x32 pixels per face. [S]
- Since the grid is baked from the rendered scene, baking it once at load time from the lightmapped static scene (moving objects hidden) would capture the baked light for the moving objects to use. [I]

**Nothing else.** No per-object probe, no reflection-probe placement, no "mixed lighting" mode exists in r188 core or add-ons for WebGL. [S] by absence: searched the r188 package and the [examples list](https://github.com/mrdoob/three.js/blob/r188/examples/files.json)

### The rule that shapes the design: everything is added

For a `MeshStandardMaterial`, incoming diffuse light is the sum of: ambient and hemisphere lights, **plus** the probe grid (if the pixel is inside one), **plus** `lightMap x lightMapIntensity`, **plus** the environment map's diffuse light. Real-time lights are added separately. [S] [lights_fragment_begin.glsl.js](https://github.com/mrdoob/three.js/blob/r188/src/renderers/shaders/ShaderChunk/lights_fragment_begin.glsl.js), [lights_fragment_maps.glsl.js](https://github.com/mrdoob/three.js/blob/r188/src/renderers/shaders/ShaderChunk/lights_fragment_maps.glsl.js)

Consequences, each verified in the source:

- **A lightmapped mesh still receives the environment map's diffuse light and the probe grid.** There is no switch that says "this mesh is lightmapped, skip the rest". Sky light baked into the lightmap *and* present in the environment map lights static surfaces twice. [S] same files; the grid count is per frame, not per material: [WebGLPrograms.js](https://github.com/mrdoob/three.js/blob/r188/src/renderers/webgl/WebGLPrograms.js)
- **Lights cannot be limited to some objects.** A light is included when its layers match the *camera's* layers; every lit material then receives it. A real-time sun added for the moving objects also lights the static scene, on top of a lightmap that already contains the sun. [S] [WebGLRenderer.js](https://github.com/mrdoob/three.js/blob/r188/src/renderers/WebGLRenderer.js) (`object.isLight && object.layers.test( camera.layers )`)
- **Shadow maps only darken the light that casts them.** The shader multiplies that light's colour by the shadow value; the lightmap is untouched. A moving object therefore cannot throw a shadow into sunlight that lives in the lightmap. [S] [lights_fragment_begin.glsl.js](https://github.com/mrdoob/three.js/blob/r188/src/renderers/shaders/ShaderChunk/lights_fragment_begin.glsl.js)

### What has to be built by hand

All [I]: reasoned from the rule above, not prototyped.

- **Deciding the split of light between carriers.** Two coherent splits:
  - *Sun live, the rest baked.* The lightmap holds sky light and all bounced light, but not direct sun. One real-time `DirectionalLight` with a shadow map covers the crossroads; every mesh casts and receives. Moving objects then get sun, shading and real shadows with no special case, and cast correct shadows on the static scene. Cost: a shadow pass every frame, and sun shadows as sharp or soft as a shadow map allows. In Blender this lightmap is two bakes combined by script (for example "indirect from all lights" plus "direct from the sky only").
  - *Everything baked.* The lightmap holds all light including the sun. No real-time light may shine on the static scene. Moving objects are lit only by the environment map and/or the probe grid, and their shadows are faked (below). Cheapest to draw; weakest for the moving objects.
- **Keeping static meshes from being lit twice.** Either leave the environment map's diffuse part and the probe grid out of lightmapped materials with a small shader change (`onBeforeCompile`), or leave that light out of the lightmap. three.js has no ready option.
- **Probe grid placement and bake at load time**, with moving objects hidden during the bake, and a check of how long it takes on a phone.

### Shadows and ground contact for moving objects

- **Real shadow map.** `castShadow` / `receiveShadow` per object; shadow map types in r188 are Basic, PCF and VSM (`PCFSoftShadowMap` is deprecated and falls back to PCF). `renderer.shadowMap.autoUpdate` and `light.shadow.autoUpdate` can stop the redraw when nothing moves. [S] [constants.js](https://github.com/mrdoob/three.js/blob/r188/src/constants.js), [WebGLShadowMap.js](https://github.com/mrdoob/three.js/blob/r188/src/renderers/webgl/WebGLShadowMap.js), [LightShadow.js](https://github.com/mrdoob/three.js/blob/r188/src/lights/LightShadow.js)
- Cost, from the manual: with shadow-casting lights the scene is drawn once more per light; "one common solution is to have multiple lights but only one directional light generating shadows". [S] [manual, Shadows](https://threejs.org/manual/pages/shadows.html)
- `SunLight` (add-on, cascaded shadows) is explicitly "not a good fit for small, bounded scenes like dioramas"; a plain `DirectionalLight` suits a single crossroads. [S] [SunLight.js](https://github.com/mrdoob/three.js/blob/r188/examples/jsm/lights/SunLight.js)
- **Shadow-only surface.** `ShadowMaterial` "can receive shadows, but otherwise is completely transparent"; its darkness is `opacity x (1 - shadow)`, independent of the light's brightness. [S] [ShadowMaterial.js](https://github.com/mrdoob/three.js/blob/r188/src/materials/ShadowMaterial.js), [shadow.glsl.js](https://github.com/mrdoob/three.js/blob/r188/src/renderers/shaders/ShaderLib/shadow.glsl.js). A copy of the ground with this material, and a shadow-casting light of zero intensity, might lay moving-object shadows over a fully baked ground without adding light. [I]
- **Contact shadows.** The official example [webgl_shadow_contact](https://threejs.org/examples/webgl_shadow_contact.html) draws the objects' depth from below with an orthographic camera, blurs it, and shows it on a ground plane. Works on flat ground only. [S] [example source](https://github.com/mrdoob/three.js/blob/r188/examples/webgl_shadow_contact.html)
- **Planar shadows.** `ShadowMesh`: "a very performant alternative to classic shadow mapping", but "shadows can only be casted on flat planes" and "no soft shadows support". [S] [ShadowMesh.js](https://github.com/mrdoob/three.js/blob/r188/examples/jsm/objects/ShadowMesh.js)
- **Blob shadows.** "Make a plane, put a grayscale texture in the plane that approximates a shadow, draw it above the ground below your object." [S] [manual, Shadows](https://threejs.org/manual/pages/shadows.html)
- **Mixing a real-time shadow with a baked lightmap** is not a ready feature. It follows from the rule above: the shadow only removes light that is still real-time. [S] for the rule, [I] for the conclusion

## 4. Free alternatives to Blender for the bake

| Tool | What it is | Why not clearly better |
| --- | --- | --- |
| three.js r188 `LightMapper` + `RayTracedRadiosity` + `unwrapUVs` | A lightmap baker inside three.js: unwraps to `uv1`, traces rays on the GPU, has a denoiser, seam stitching and gutter filling. Example `webgpu_baking_lightmap`. | "Can only be used with WebGPURenderer and a WebGPU backend"; "only the colors of the materials are used, texture maps are ignored and all surfaces are opaque"; bakes indirect light by default, with the direct light of sun-type lights "left to the materials" unless passed in through a `lights` option. It would have to run in a desktop browser driven by script, and its result saved by hand-written code. [S] [LightMapper.js](https://github.com/mrdoob/three.js/blob/r188/examples/jsm/lighting/LightMapper.js), [RayTracedRadiosity.js](https://github.com/mrdoob/three.js/blob/r188/examples/jsm/lighting/RayTracedRadiosity.js), [unwrapUVs.js](https://github.com/mrdoob/three.js/blob/r188/examples/jsm/utils/unwrapUVs.js) |
| three.js `ProgressiveLightMap` | The old in-browser accumulating lightmap. | Removed in r188. [S] [Migration guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide) |
| [xatlas](https://github.com/jpcy/xatlas) | MIT library that "generates unique texture coordinates suitable for baking lightmaps". | Unwrap only, no baking. A possible replacement for Blender's unwrap if Smart UV Project disappoints. [S] |
| [glTF-Transform `unwrap()`](https://gltf-transform.dev/modules/functions/functions/unwrap) | Adds a UV set (for example `TEXCOORD_1`) to a glTF file by script, one atlas per mesh or per scene. | Unwrap only; marked experimental. [S] |
| [The Lightmapper](https://github.com/Naxela/The_Lightmapper) | GPL Blender add-on wrapping Cycles baking with denoising and filtering. | Driven from the interface; the page describes no command-line use; documentation "under construction". It adds a dependency on top of the same Cycles bake. [S] |
| [react-three-lightmap](https://github.com/pmndrs/react-three-lightmap) | In-browser lightmap and AO baker. | Built for React; "currently the lightmap is indirect-only"; lists proper denoising as a wish. [S] |
| Godot `LightmapGI` | GPU lightmapper inside the Godot editor, with automatic probes for dynamic objects. | Output is Godot's own `.lmbake`/`.exr` pair; the documentation describes neither command-line baking nor export for other engines. [S] [Godot docs](https://docs.godotengine.org/en/stable/tutorials/3d/global_illumination/using_lightmap_gi.html) |

Conclusion: Blender with Cycles stays the tool for the bake. It is the only one here that is free, already installed, fully scriptable, traces textured materials, and bakes direct and indirect light. [I] from the table

## Open points

Could not be verified from sources:

- **`docs.blender.org` pages** were not readable by the tools (HTTP 403). The same text was read from the manual's source repository; operator signatures from the installed Blender 5.3.0.
- **Cause of the 3-minute first GPU run.** Measured, but attributed to Metal kernel compilation by inference only.
- **Which target phones expose ASTC HDR to WebGL 2**, and so whether an HDR lightmap can be block-compressed there or stays at 33.5 MB per 2048x2048 map.
- **Whether `hide_render` objects leave no trace in the bake** was run, not inspected by eye.
- **Blender issue pages** (denoise seam artefacts in bakes, kernel loading time) could not be opened; only their titles were seen.

Only a prototype can settle:

1. **Real bake time and memory** with the actual assets (image textures, many triangles, hundreds of objects) on the fanless Mac, including the per-object fixed cost and any slowdown from heat.
2. **`lightMapIntensity = Math.PI`** and "Blender sun strength = three.js light intensity": derived from one measurement and the shader source, to be confirmed by comparing a Cycles render with the three.js picture.
3. **Noise without the denoiser**: how many samples a lighting-only lightmap needs at the chosen texel density, or whether a separate denoise step is worth scripting.
4. **Seams and texel density** with Smart UV Project on real assets: how many islands, how much atlas is wasted, whether xatlas does better.
5. **Which split of light** (sun live and the rest baked, or everything baked) looks right and runs well on a phone. This is the main design decision the spec has to take, and it changes what the bake script produces.
6. **Removing double light on static meshes** (environment diffuse and probe grid on top of the lightmap): that a small shader change through `onBeforeCompile` does it cleanly in r188.
7. **Probe grid at load time**: bake duration on a phone for a grid covering the crossroads, light leaking through thin walls, and whether the grid picks up lightmapped surfaces correctly.
8. **Ground contact**: which of shadow map, shadow-only surface with a zero-intensity light, contact shadows or blobs looks believable next to baked light, on the sloped or uneven parts of the real ground too.
9. **LDR lightmap option**: if the sun stays real-time, the lightmap's range is small and an 8-bit texture might be enough; banding has to be looked at.
