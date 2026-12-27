# What the owner's phones support

Type: task
Status: resolved

## Question

Which texture formats and sizes do the owner's iPhone and Android phone really accept?

"What a recent phone can afford" could not confirm from sources whether the phones' browsers accept the compressed texture formats (including the one for bright, high-range lightmaps) or what their largest texture size is; the lightmap format hangs on it. Add a small throwaway page that reads these values from the browser, on its own branch, have the owner open it on each phone, and record here the device, the browser version and the values.

## Answer

Resolved 2026-12-27. The owner opened the check page on an iPhone; there is no Android phone to test, and the owner took Android out of the targets (see the end).

**What was done**

- A throwaway page and a small local server, on branch `prototype/phone-texture-support` (worktree `.claude/worktrees/phone-texture-support`), in `prototypes/phone-texture-support/`. The page reads the browser's WebGL 2 limits and extensions, uploads one block in each compressed format, decodes a high-range ASTC block and reads it back, allocates a 2048 and a 4096 texture, and posts the result to the server.
- To run it again: `python3 serve.py <folder-for-reports> 8765` in that folder, then open `http://<the Mac's address>:8765` on a device on the same Wi-Fi.

**Devices**

| | iPhone | Mac (desktop sample) |
|---|---|---|
| Device | iPhone 17 (as stated by the owner; screen 402 x 874 at pixel ratio 3) | MacBook Air M4 |
| Browser | DuckDuckGo 27.3 on WebKit `Version/27.3` | Google Chrome 159.0.8154.113, run without a window |
| Graphics, as reported | "Apple GPU" | "ANGLE Metal Renderer: Apple M4" |

The iPhone's user-agent string was `Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.3 Mobile/15E148 Safari/604.1 Ddg/27.3`. The "iPhone OS 18_7" part is not a reliable iOS version. Every iPhone browser uses the system's WebKit, so the values should hold for Safari on the same phone; Safari itself was not opened.

**Values** (identical on both unless noted)

| | iPhone 17 | Mac |
|---|---|---|
| WebGL 2 | yes | yes |
| Largest texture (`MAX_TEXTURE_SIZE`) | 16384 | 16384 |
| Largest cube map / 3D texture / array layers | 16384 / 2048 / 2048 | same |
| Largest renderbuffer | 16384 | 16384 |
| Largest anti-aliasing sample count (`MAX_SAMPLES`) | 8 | 4 |
| Texture units per shader / in total | 16 / 32 | same |
| Largest anisotropy | 16 | 16 |
| ASTC (`WEBGL_compressed_texture_astc`) | yes, profiles `ldr` and `hdr` | yes, `ldr` and `hdr` |
| ASTC high-range block decoded and read back | (2, 0.5, 0.25, 1) as expected | same |
| ETC2 (`WEBGL_compressed_texture_etc`), RGB and RGBA upload | accepted | accepted |
| BC7 and BC6H (`EXT_texture_compression_bptc`) upload | accepted | accepted |
| S3TC, RGTC, ETC1, PVRTC | all present | all present |
| Half-float, RGB9E5 and R11G11B10F texture upload | accepted | accepted |
| Linear filtering of float textures (`OES_texture_float_linear`) | yes | yes |
| Drawing into float and half-float buffers | yes | yes |
| Allocating a 2048 and a 4096 RGBA8 texture | both succeeded, context not lost | same |

Extensions listed by the iPhone: `EXT_clip_control`, `EXT_color_buffer_float`, `EXT_color_buffer_half_float`, `EXT_conservative_depth`, `EXT_depth_clamp`, `EXT_float_blend`, `EXT_polygon_offset_clamp`, `EXT_render_snorm`, `EXT_texture_compression_bptc`, `EXT_texture_compression_rgtc`, `EXT_texture_filter_anisotropic`, `EXT_texture_mirror_clamp_to_edge`, `EXT_texture_norm16`, `KHR_parallel_shader_compile`, `NV_shader_noperspective_interpolation`, `OES_draw_buffers_indexed`, `OES_sample_variables`, `OES_shader_multisample_interpolation`, `OES_texture_float_linear`, `WEBGL_blend_func_extended`, `WEBGL_clip_cull_distance`, `WEBGL_compressed_texture_astc`, `WEBGL_compressed_texture_etc`, `WEBGL_compressed_texture_etc1`, `WEBGL_compressed_texture_pvrtc`, `WEBKIT_WEBGL_compressed_texture_pvrtc`, `WEBGL_compressed_texture_s3tc`, `WEBGL_compressed_texture_s3tc_srgb`, `WEBGL_debug_renderer_info`, `WEBGL_debug_shaders`, `WEBGL_lose_context`, `WEBGL_multi_draw`, `WEBGL_polygon_mode`, `WEBGL_provoking_vertex`, `WEBGL_render_shared_exponent`, `WEBGL_stencil_texturing`. The Mac's Chrome lists the same except the WebKit-prefixed PVRTC name, plus `EXT_disjoint_timer_query_webgl2` and `WEBGL_shader_pixel_local_storage`.

**What it means for the lightmap format**

- On the owner's iPhone and Mac the compressed high-range format is really usable: the browser offers the ASTC `hdr` profile and decodes it correctly. So a lightmap can travel as KTX2 UASTC HDR and stay at 8 bits per pixel in memory, the cheap case in "What a recent phone can afford", without falling back to half-float.
- Texture size is not a limit: 16384 is far above the 2048 the budgets plan for.
- Not measured here, still for "A first look at the crossroads": how much texture memory survives, and frame rate. Only the 4x4 ASTC block size was tried. No real KTX2 file was loaded through three.js. One iPhone model was tested; older iPhones were not.

**Android leaves the targets**

- The owner has no Android phone. Asked how to treat Android, the owner chose to take it out of the targets rather than keep it untested or look for a borrowed phone. The agent had recommended keeping it and testing on a borrowed phone.
- The map's Destination, its steer on phones and its Out of scope section are updated. The game may well run on Android, but nothing is promised or checked there.
- Milestone 1's ticket 07 still asks for a check on an Android phone; a comment there records that the owner has none.
