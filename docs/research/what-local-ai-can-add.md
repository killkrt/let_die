# What local AI can add

Research ticket for the milestone 2 (photorealistic crossroads) planning. Checked on 2026-12-27.

**Question.** Which free AI tools, running locally on the owner's computer, can really improve ready-made assets — and which are not ready?

**How to read this note.**

- Every claim carries a link to the page that owns it (repository, licence file, model card, vendor documentation).
- "Verified" means read on that primary source on the date above. "Inferred" means my own conclusion from verified facts; it is marked each time.
- Nothing was downloaded, installed or run. Every speed and quality statement is either quoted from a source (measured on another machine) or marked as inferred. Only a trial settles them.
- Licence remarks are a reading of the licence text, not legal advice.

## Answer in brief

1. **Worth trying, small and safe:** DeepBump (normal and height maps from a colour texture, command line, runs on CPU) and a Real-ESRGAN-family upscaler with the original Real-ESRGAN weights (BSD-3). Both are tiny on disk and need no GPU setup.
2. **Worth trying, medium cost:** one image model run through **mflux** (MLX, command line, MIT). The two candidates with permissive weights are **FLUX.2 klein 4B** (Apache-2.0, 4.6 GB at 4-bit, also edits images) and **Z-Image Turbo** (Apache-2.0, 5.9 GB at 4-bit). Use: make or vary textures and decals (clothes, faces, dirt, blood), not whole assets.
3. **Worth one trial, uncertain result:** Marigold "IID Appearance" for roughness and metallic maps from a picture (OpenRAIL++), and **StableGen** (Blender add-on that projects generated textures onto a model through ComfyUI; it supports macOS on Apple Silicon and the installed Blender 5.3, but it needs 15 GB or more of disk).
4. **Not ready on this computer:** image-to-3D. The only strong open model that is licence-clean, TRELLIS.2 (MIT), is officially Linux + NVIDIA only; the Mac ports need about 15 GB of downloads, peak at about 18 GB of memory and were measured on an M4 Pro with a fan. Their meshes are far too heavy for a phone without clean-up. Use it, if at all, for background props.
5. **Do not use:** the Hunyuan3D family. Its licence "does not apply in the European Union, United Kingdom and South Korea" and forbids showing outputs there — a public GitHub Pages game is shown everywhere.
6. **Not worth it:** AI sky/environment generation (the only open text-to-HDRI model found is non-commercial; the rest give ordinary 8-bit pictures that cannot light a scene, and CC0 HDRIs already exist) and Dream Textures (no release since August 2024).
7. **Better than AI where it applies:** Apple Object Capture (free, built into macOS, scriptable) turns photos of a real object into a model with full PBR maps. Good for bins, barriers, kerbs; bad for shiny or glass objects such as cars.
8. **People:** no local AI tool makes a usable, rigged, licence-clean person. The realistic route is a non-AI human generator (MPFB, CC0 output) plus AI only for texture variation.
9. **Licence traps found:** many popular weights are non-commercial or research-only (list in "Licence summary"). Tools under GPL/AGPL do not restrict what you do with their output.
10. **Disk is the first blocker.** The computer has about 12 GB free. Items 1 and 2 fit; anything using ComfyUI, StableGen or image-to-3D needs disk to be freed first.

## The computer, as checked

Checked locally on 2026-12-27 (verified by running system commands, nothing installed):

| Item | Value |
|---|---|
| Chip, memory | Apple M4, 24 GB |
| macOS | 27.3.1 |
| Free disk | about 12 GB of 228 GB |
| Blender | 5.3.0 |
| LM Studio | installed |
| Developer tools | Command Line Tools only (no full Xcode); `swift`, `uv`, `brew`, `python3`, `ffmpeg` present |

Consequences:

- LM Studio does not help with assets: its documentation describes running language models ("Download and run local LLMs"), through llama.cpp and MLX, and says nothing about image models ([LM Studio docs](https://lmstudio.ai/docs/app)). Inferred: it could at most host a vision model that an agent uses to judge renders.
- The MacBook Air has no fan. One Mac port author measured the same job running "6–10× longer" on an M4 Pro once the machine was hot ([trellis-mac README](https://github.com/shivampkumar/trellis-mac)). Inferred: long generation jobs on the Air will slow down more than the published figures suggest.

## Tables per use

Legend for "Runs here?": **Yes** = the source states Apple Silicon support; **Experimental** = the source says so; **Port** = only through a third-party port; **No** = CUDA/NVIDIA only.

### 1. Sharpen or enlarge textures

| Tool | What it does | Runs here? | Disk | Script | Licence: tool / weights | Verdict |
|---|---|---|---|---|---|---|
| Real-ESRGAN (ncnn build) | 2×–4× enlargement of a picture | Unclear (macOS build from 2022; Apple Silicon not mentioned) | 52 MB zip, models included | Yes, one command | BSD-3 (repo) / no separate weights licence stated | Try first |
| Upscayl + `upscayl-bin` | Same engine with extra models and a GUI | Unclear (macOS 12+; needs Vulkan; arm64 build documented) | 385 MB app, or 9 MB command-line zip | Yes (`upscayl-bin`) | AGPL-3.0 / mixed: some bundled models are **non-commercial** | Try, with the Real-ESRGAN models only |
| chaiNNer | Node editor running many upscale models | Yes (PyTorch MPS) | Not stated | Experimental CLI | GPL-3.0 / depends on the model | Skip unless a GUI is wanted |
| SeedVR2 3B via mflux | Diffusion upscaler, adds plausible detail | Yes (MLX) | Not verified (upstream 6.8–14.6 GB) | Yes | MIT / Apache-2.0 | Too big for now |
| Kandinsky ImageSR 2.0 Flash via mflux | One-step 2×/4× upscaler | Yes (MLX) | 2.4 GB at 8-bit | Yes | MIT / MIT | Good second candidate |
| DeepBump upscale | 2×/4× upscale | Yes (CPU) | Small | Yes | GPL-3.0 | Comes free with DeepBump |

### 2. PBR maps (normal, height, roughness) from a colour texture or a photo

| Tool | What it does | Runs here? | Disk | Script | Licence: tool / weights | Verdict |
|---|---|---|---|---|---|---|
| DeepBump | Colour → normal; normal → height; normal → curvature | Yes (CPU, ONNX; inferred) | Small (size not listed) | Yes (`cli.py`), also a Blender add-on | GPL-3.0 (repo) | Try first |
| Marigold IID Appearance | Picture → albedo, roughness, metallic | Yes (`--apple_silicon` flag) | About 2.6 GB (fp16 files; inferred) | Yes | Apache-2.0 / OpenRAIL++ | One trial |
| Marigold Normals / Depth | Picture → normal or depth | Yes | Same again per model | Yes | Apache-2.0 / OpenRAIL++ | Only if DeepBump disappoints |
| StableDelight | Estimates a clean albedo from a picture (StableGen uses it for that) | Not stated | 3.3 GB | Not checked | weights Apache-2.0 | Only inside StableGen |
| StableMaterials | Text or picture → tileable 512×512 material (5 maps) | Card says "switch to mps" | 8.9 GB repo | Yes (diffusers) | weights "openrail" (no licence text on the card) | Skip: low resolution, big |
| MatFuse | Text or picture → material | No (12 GB of GPU memory, CUDA commands) | 3–4.6 GB | Yes | weights MIT | Skip |
| CHORD (Ubisoft) | Texture → full PBR set | Not stated (CUDA install shown) | 2.8 GB | Yes | **Research-only** | Do not use |
| Depth Pro (Apple) | Picture → depth (could give height) | Yes (mflux) | 1.9 GB | Yes | **Research-only** weights | Do not use |
| Depth Anything V2 | Picture → depth | Not checked | 0.1 GB (Small) | Yes | Small: Apache-2.0; Large: **CC-BY-NC** | Small only |

### 3. Generating or editing pictures (textures, decals, faces, clothes)

| Tool or model | What it does | Runs here? | Disk | Script | Licence: tool / weights | Verdict |
|---|---|---|---|---|---|---|
| mflux (runner) | Runs many image models on MLX | Yes (Mac-only tool) | Small + models | Yes: commands and Python | MIT / per model | Best fit for an agent |
| FLUX.2 klein 4B | Text → image and image editing, 4 steps | Yes (mflux, ComfyUI, Draw Things) | 4.6 GB (4-bit), 6.6 GB (6-bit) | Yes | Apache-2.0 | Try first |
| Z-Image Turbo | Text → realistic image, 9 steps | Yes (mflux, ComfyUI) | 5.9 GB (4-bit), 8.5 GB (6-bit) | Yes | Apache-2.0 | Try (pick one of the two) |
| SDXL base 1.0 | Text → image; largest set of add-ons (ControlNet, inpainting) | Yes (ComfyUI, Draw Things, Core ML) | 6.9 GB | Yes | OpenRAIL++-M | Only if StableGen is used |
| ComfyUI (runner) | Node engine for nearly every open model, incl. 3D | Yes | About 5 GB + models | Yes: local API, `comfy-cli` | GPL-3.0 / per model | Needed only for StableGen or 3D |
| Draw Things (runner) | Free Mac app, also a command-line tool | Yes | App + models | Yes (`draw-things-cli`) | App free; public code GPL-3.0 / per model | Alternative to mflux |
| FLUX.1 dev, FLUX.2 klein 9B, FLUX 3 Klein, Qwen-Image 2.1, SDXL-Turbo | Stronger or newer image models | Yes | 5–20 GB | Yes | **Non-commercial, research or revenue-capped** | Avoid |
| IP-Adapter FaceID | Keeps a face identity across pictures | — | — | — | **Research only** | Do not use |

### 4. A 3D model from one or several pictures

| Tool | What it does | Runs here? | Disk | Script | Licence: tool / weights | Verdict |
|---|---|---|---|---|---|---|
| TripoSR | One picture → rough textured mesh | CPU likely; MPS not mentioned | 1.7 GB | Yes (`run.py`) | MIT / MIT | Cheap trial; expect low quality |
| Stable Fast 3D | One picture → UV-mapped mesh with material values | Experimental; authors advise CPU below 32 GB | 4.0 GB (gated) | Yes | Stability Community Licence | Possible; licence has conditions |
| SPAR3D | Same family, newer | Experimental (tested on M4 Max 36 GB) | 7.3 GB (gated) | Yes | Stability Community Licence | Possible; heavier |
| TRELLIS.2 (official) | One picture → detailed mesh with PBR | **No** (Linux, NVIDIA 24 GB) | 16 GB | Yes | MIT / MIT (+ DINOv3 licence) | Not on this Mac |
| TRELLIS.2 via `trellis-mac` | Port to PyTorch MPS | Port; 24 GB "recommended" | about 15 GB | Yes (`generate.py`) | MIT port; pulls a **non-commercial** background remover | Not ready here |
| TRELLIS.2 via `mlx-spatial` | Port to MLX | Port | 11.3 GB (8-bit bundle) | Yes (CLI per pipeline) | MIT / mixed | Not ready here |
| TRELLIS.2 via ComfyUI core nodes | Built into ComfyUI | Not confirmed for Mac | about 9 GB + ComfyUI | Yes (API) | GPL-3.0 / MIT (+ DINOv3) | Not confirmed |
| Hunyuan3D-2 / 2mini / 2.1 | One picture → mesh + texture (2.1: PBR) | README says macOS supported | 15–75 GB repos | Yes | **Licence excludes EU, UK, South Korea** | Do not use |
| TRELLIS (v1) | Older version | **No** (Linux, NVIDIA 16 GB) | 3.3 GB | Yes | MIT | No |
| InstantMesh | One picture → mesh | **No** (CUDA) | 7.3 GB | Yes | Apache-2.0 | No |
| SAM 3D Objects | Object in a photo → 3D | Port only (`mlx-spatial`) | 13 GB (manual approval) | Yes | SAM License | No |

### 5. Texturing a model inside Blender

| Tool | What it does | Runs here? | Disk | Script | Licence | Verdict |
|---|---|---|---|---|---|---|
| StableGen 0.5.0 | Projects generated views onto meshes, bakes colour and PBR maps, exports glTF | Yes: macOS Apple Silicon build; Blender 4.2–4.5 or 5.1+ | 10–50 GB models + about 5 GB ComfyUI | Partly (installer is a command; the rest is a Blender add-on) | GPL-3.0; models vary | One trial after freeing disk |
| Dream Textures 0.4.1 | Older Stable Diffusion inside Blender | Built for Blender 4.1 | 0.4 GB + models | — | GPL-3.0 | Skip (stale) |

### 6. Photogrammetry (not AI, free on the Mac)

| Tool | What it does | Runs here? | Disk | Script | Licence | Verdict |
|---|---|---|---|---|---|---|
| Apple Object Capture (`PhotogrammetrySession`) | Folder of photos → USDZ model with texture maps | macOS 12+, GPU with 4 GB and ray tracing | Part of macOS | Yes (Swift API; Apple's sample is a command-line app) | Apple system API; your photos, your model | Try for real street objects |

### 7. Sky and environment

| Tool | What it does | Licence | Verdict |
|---|---|---|---|
| Text2Light | Text → HDR panorama | **Non-commercial** (S-Lab License) | Do not use |
| Panorama add-ons for image models | Text → ordinary 8-bit 360° picture | Varies | Cannot light a scene (inferred) |
| Poly Haven HDRIs (not AI) | Ready HDR skies | CC0 | Use these |

### 8. People

| Tool | What it does | Licence | Verdict |
|---|---|---|---|
| MPFB 2 (not AI) | Human generator inside Blender (needs Blender 4.2+) | Code GPL-3.0; assets and output CC0 | The base for people |
| FLUX.2 klein 4B edit, SDXL inpainting | Vary a face or clothes texture | Apache-2.0; OpenRAIL++ | Try for variation |
| Image-to-3D for people | Fused, unrigged mesh | — | Not usable for struck bodies |

## Details and sources

### 1. Upscalers

**Real-ESRGAN.**
- Code is BSD 3-Clause ([LICENSE](https://github.com/xinntao/Real-ESRGAN/blob/master/LICENSE)). The README gives no separate licence for the weights; they are release files of the same repository ([README](https://github.com/xinntao/Real-ESRGAN), [releases](https://github.com/xinntao/Real-ESRGAN/releases)). Inferred: the weights fall under the repository licence.
- A portable command-line build exists for macOS (`realesrgan-ncnn-vulkan-20220424-macos.zip`, 52 MB) that "includes all the binaries and models required. No CUDA or PyTorch environment is needed"; usage is `./realesrgan-ncnn-vulkan -i input.jpg -o output.png -n model_name` with scale 2, 3 or 4 ([README](https://github.com/xinntao/Real-ESRGAN), [releases](https://github.com/xinntao/Real-ESRGAN/releases)). The page does not mention Apple Silicon, and the build dates from April 2022.
- The general-purpose weights are small: `RealESRGAN_x4plus.pth` 67 MB, `realesr-general-x4v3.pth` 4.9 MB ([releases](https://github.com/xinntao/Real-ESRGAN/releases)).
- The Python script supports tiles, alpha channel and 16-bit images ([README](https://github.com/xinntao/Real-ESRGAN)).

**Upscayl.**
- AGPL-3.0; "uses Real-ESRGAN and Vulkan"; macOS 12 and later; "You'll need a Vulkan compatible GPU ... Many iGPUs (integrated graphics) do not work" ([README](https://github.com/upscayl/upscayl)). Its compatibility list does not name Apple Silicon ([wiki](https://github.com/upscayl/upscayl/wiki/Compatibility-List)).
- The command-line engine is `upscayl-ncnn` (AGPL-3.0); its build notes include an arm64 macOS configuration and it ships a 9 MB macOS zip, last released 2025-12-07 ([repo](https://github.com/upscayl/upscayl-ncnn), [releases](https://github.com/upscayl/upscayl-ncnn/releases)). The app's last release is 2.15.0, 2024-12-25 ([releases](https://github.com/upscayl/upscayl/releases)).
- Licence trap: Upscayl credits bundled models from OpenModelDB ([README](https://github.com/upscayl/upscayl)). There, UltraSharp and Remacri are CC-BY-NC-SA-4.0 (non-commercial) and HFA2k is CC-BY-4.0 (credit required) ([4x-UltraSharp](https://openmodeldb.info/models/4x-UltraSharp), [4x-Remacri](https://openmodeldb.info/models/4x-Remacri), [4x-HFA2k](https://openmodeldb.info/models/4x-HFA2k)).

**chaiNNer.** GPL-3.0; "Apple Silicon Macs are supported with PyTorch MPS acceleration"; ONNX is CPU-only on Mac; "NCNN may not work properly on some configurations" ([README](https://github.com/chaiNNer-org/chaiNNer)). It can run a saved chain from the command line, but the page calls that mode experimental and advises against production use ([CLI wiki](https://github.com/chaiNNer-org/chaiNNer/wiki/05--CLI)).

**Diffusion upscalers through mflux.**
- mflux lists SeedVR2 as "Best upscaling model" and Kandinsky ImageSR 2.0 as "Prompt-free deterministic super-resolution (×2, ×4)" ([mflux README](https://github.com/mflux-community/mflux)). Commands: `mflux-upscale-seedvr2 --image-path input.png --resolution 2x`, also over a whole folder ([SeedVR2 README](https://github.com/mflux-community/mflux/blob/main/src/mflux/models/seedvr2/README.md)).
- SeedVR2 weights are Apache-2.0; the upstream repository is 14.6 GB ([model card and files](https://huggingface.co/ByteDance-Seed/SeedVR2-3B)); a half-precision 3B file is 6.8 GB ([files](https://huggingface.co/numz/SeedVR2_comfyUI/tree/main)). Its authors call the models "prototype" and "sometimes not robust to heavy degradations" ([model card](https://huggingface.co/ByteDance-Seed/SeedVR2-3B)).
- Kandinsky ImageSR 2.0 Flash is MIT; 4.24 GB full, 2.36 GB at 8-bit ([mflux README for it](https://github.com/mflux-community/mflux/blob/main/src/mflux/models/kandinsky_imagesr/README.md), [quantised files](https://huggingface.co/mflux-community/kandinsky-imagesr-2.0-flash-mflux-q8/tree/main)).

**What to expect (inferred).** Upscalers invent plausible detail; they help a blurry 512–1K colour texture that came with a free model, and do little for assets that are already 2K–4K. A phone build will ship 1K–2K textures anyway, so the gain is limited to the worst textures. Enlarge the colour map only and regenerate the normal map from it; do not push a normal map through a picture upscaler.

### 2. PBR maps from a picture

**DeepBump.**
- "A machine-learning driven tool to generate normal & height maps from single pictures"; also normal → curvature and an upscale mode; "This repo is under the GPL license" ([README](https://github.com/HugoTini/DeepBump)).
- Command line: `python3 cli.py color.jpg normals.jpg color_to_normals`, `... normals_to_height`, with a seamless option for tiling textures; needs only `numpy`, `onnxruntime` and `imageio` ([cli.md](https://github.com/HugoTini/DeepBump/blob/master/cli.md)). Inferred from those dependencies: it runs on the CPU and needs no GPU setup.
- Latest release v8, 2025-03-17 ([releases](https://github.com/HugoTini/DeepBump/releases)).
- It gives no roughness map. Inferred: roughness has to come from the asset, from Marigold, or from a hand rule (for example, inverted and levelled colour).

**Marigold.**
- Code is Apache-2.0; it has an intrinsic-decomposition model "predicting Albedo, Roughness, and Metallicity" and another predicting albedo, shading and residual; a `--apple_silicon` flag uses MPS; scripts take a folder of images ([README](https://github.com/prs-eth/Marigold)).
- Weights are OpenRAIL++ ([appearance model](https://huggingface.co/prs-eth/marigold-iid-appearance-v1-1), [normals model](https://huggingface.co/prs-eth/marigold-normals-v1-1)). Each repository holds several copies of the same network; the half-precision UNet is 1.73 GB ([files](https://huggingface.co/prs-eth/marigold-iid-appearance-v1-1/tree/main)).
- Quality warning from a project that uses it: "The maps are estimates made from images; they are not measured material properties"; albedo "may lose texture detail and tends to desaturate colors" ([StableGen wiki, PBR maps](https://github.com/sakalond/StableGen/wiki/PBR-maps)).

**StableMaterials and MatFuse.**
- StableMaterials generates basecolor, normal, height, roughness and metallic, tileable, from text or an image, but "the base model generates low-resolution (512x512) material maps" and the refiner "will be released shortly"; the sample code notes "switch to mps for apple devices"; the licence tag is "openrail" with no licence text on the card ([model card](https://huggingface.co/gvecchio/StableMaterials)). Repository size 8.9 GB ([files](https://huggingface.co/gvecchio/StableMaterials/tree/main)).
- MatFuse: "For inference, at least 12GB of GPU VRAM are necessary", commands use CUDA ([README](https://github.com/giuvecchio/matfuse-sd)); weights tagged MIT ([model page](https://huggingface.co/gvecchio/MatFuse)).

**Research-only or non-commercial (do not use for the game).**
- CHORD: "released under the Ubisoft Machine Learning License (Research-Only - Copyleft)" ([README](https://github.com/ubisoft/ubisoft-laforge-chord), [model page](https://huggingface.co/Ubisoft/ubisoft-laforge-chord)).
- Apple Depth Pro: licence grants use "exclusively for Research Purposes", which "does not include any commercial exploitation, product development or use in any commercial product or service" ([LICENSE](https://huggingface.co/apple/DepthPro/blob/main/LICENSE)).
- Depth Anything V2: Small is Apache-2.0, Large is CC-BY-NC-4.0 ([Small](https://huggingface.co/depth-anything/Depth-Anything-V2-Small), [Large](https://huggingface.co/depth-anything/Depth-Anything-V2-Large)).

**What to expect (inferred).** Free PBR libraries already ship full map sets, so this use matters only for textures that come as colour only (typical for free vehicle and character models). DeepBump covers the normal map cheaply; a guessed roughness map is the weak point.

### 3. Image models and their runners

**mflux (the best fit for script-driven work).**
- MIT; "Run the latest state-of-the-art generative image models locally on your Mac in native MLX"; installed with `uv tool install --upgrade mflux`; each model has its own command (for example `mflux-generate-z-image-turbo --prompt ... --steps 9 -q 8`) and a Python API ([README](https://github.com/mflux-community/mflux)).
- Features include image-to-image, in-context editing, ControlNet, fill/inpainting and LoRA ([README](https://github.com/mflux-community/mflux)).
- Without a quantisation flag it picks one from the Mac's memory: "q6 from 24 GB"; pre-quantised downloads are used when available ([common README](https://github.com/mflux-community/mflux/blob/main/src/mflux/models/common/README.md)).

**FLUX.2 klein 4B.**
- "Open weights available for commercial use under the Apache 2.0 license"; one model for generation and editing ([model card](https://huggingface.co/black-forest-labs/FLUX.2-klein-4B)).
- Disk through mflux: 4.62 GB at 4-bit, 6.59 GB at 6-bit ([q4 files](https://huggingface.co/mflux-community/flux2-klein-4b-mflux-q4/tree/main), [q6 files](https://huggingface.co/mflux-community/flux2-klein-4b-mflux-q6/tree/main)); the original is about 15 GB ([mflux FLUX.2 README](https://github.com/mflux-community/mflux/blob/main/src/mflux/models/flux2/README.md)).
- Measured by the mflux authors on an M4 Pro with 64 GB: a 1024×1024 image, 4 steps, full precision, about 27 s (20 s with the small text encoder); peak memory 4.3 GB for a saved 4-bit model at 512×512 ([mflux FLUX.2 README](https://github.com/mflux-community/mflux/blob/main/src/mflux/models/flux2/README.md)). Inferred: the fanless M4 Air will be slower; no figure exists.
- The 9B variant is under the FLUX Non-Commercial License ([model page](https://huggingface.co/black-forest-labs/FLUX.2-klein-9B)).

**Z-Image Turbo.**
- Apache-2.0 ([model card](https://huggingface.co/Tongyi-MAI/Z-Image-Turbo)); mflux calls it "Fast, small, very good quality and realism" ([README](https://github.com/mflux-community/mflux)).
- Disk: 5.90 GB at 4-bit, 8.45 GB at 6-bit ([q4 files](https://huggingface.co/mflux-community/z-image-turbo-mflux-q4/tree/main), [q6 files](https://huggingface.co/mflux-community/z-image-turbo-mflux-q6/tree/main)).
- Peak memory for one 1024×1024 image at 8-bit: 7.5 GB, measured on a 36 GB Mac ([mflux Z-Image README](https://github.com/mflux-community/mflux/blob/main/src/mflux/models/z_image/README.md)).

**SDXL.**
- CreativeML Open RAIL++-M ([model card](https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0)); the single-file checkpoint is 6.94 GB ([files](https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0/tree/main)).
- The licence says "Licensor claims no rights in the Output You generate using the Model" and lists use restrictions (illegal use, harm to minors, disinformation, harassment, discrimination, medical advice and similar); fictional violence is not on that list ([LICENSE.md](https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0/blob/main/LICENSE.md)).
- Apple's Core ML figures: 1024×1024 SDXL base takes 46 s on a MacBook Pro M1 Max and 37 s on an M2 Max ([apple/ml-stable-diffusion](https://github.com/apple/ml-stable-diffusion)).
- Add-ons with clean licences: ControlNet Union for SDXL, Apache-2.0, 2.5 GB ([model page](https://huggingface.co/xinsir/controlnet-union-sdxl-1.0)); SDXL inpainting, OpenRAIL++ ([model page](https://huggingface.co/diffusers/stable-diffusion-xl-1.0-inpainting-0.1)).
- SDXL-Turbo is under a non-commercial Stability licence ([model page](https://huggingface.co/stabilityai/sdxl-turbo)).

**ComfyUI.** GPL-3.0; available on macOS; supports Apple Silicon; has "a local API for integrating workflows into applications" and a command-line tool (`pip install comfy-cli && comfy install`); lists SDXL, Flux.2, Z-Image and, for 3D, "Hunyuan3D 2.1, TripoSplat, TRELLIS.2" ([README](https://github.com/comfyanonymous/ComfyUI)). StableGen puts its own ComfyUI install at "about 5 GB" ([StableGen README](https://github.com/sakalond/StableGen)).

**Draw Things.** "Completely free and runs offline"; a paid tier exists but local generation is in the free edition ([site](https://drawthings.ai/)). The public code is GPL-3.0 and includes `draw-things-cli` for local generation (`brew install --HEAD drawthingsai/draw-things/draw-things-cli`, or `swift build --product draw-things-cli`), for example `draw-things-cli generate --model flux_2_klein_4b_q6p.ckpt --prompt ...` ([community repo](https://github.com/drawthingsai/draw-things-community)).

**Models to avoid for licence reasons.**
- FLUX.1 dev: non-commercial licence ([model page](https://huggingface.co/black-forest-labs/FLUX.1-dev)). FLUX.1 schnell is Apache-2.0 but its files are 24 GB and mflux calls FLUX.1 a "legacy option" ([model page](https://huggingface.co/black-forest-labs/FLUX.1-schnell), [mflux README](https://github.com/mflux-community/mflux)).
- FLUX 3 Image Klein: "FLUX Kommunity License" ([model page](https://huggingface.co/black-forest-labs/flux-3-image-klein)); mflux summarises it as "non-commercial use, plus commercial output generation by Qualifying Users (less than US$5M gross annualized revenue ...)" ([mflux FLUX 3 README](https://github.com/mflux-community/mflux/blob/main/src/mflux/models/flux3/README.md)). The licence file itself is behind a login and was not read. It is also heavy: 18.5 GB peak memory at 4-bit when that table was measured (same source).
- Qwen-Image 2.1: "Qwen Research License" ([model page](https://huggingface.co/Qwen/Qwen-Image-2.1)). The older Qwen-Image and Qwen-Image-Edit are Apache-2.0 but 58 GB each ([Qwen-Image](https://huggingface.co/Qwen/Qwen-Image), [Qwen-Image-Edit](https://huggingface.co/Qwen/Qwen-Image-Edit)).
- IP-Adapter FaceID: "released exclusively for research purposes and is not intended for commercial use" ([model card](https://huggingface.co/h94/IP-Adapter-FaceID)).

**Blood and wounds.** Verified: the licences of the two Apache-2.0 models and of SDXL do not forbid fictional injury (sources above). The FLUX.2 klein card says its training data was filtered for "not safe for work" content and that input/output filters are included in its own repository and "encouraged" for the 4B model ([model card](https://huggingface.co/black-forest-labs/FLUX.2-klein-4B)). Whether a given model draws convincing blood splatter or wound decals is not stated anywhere and needs a trial.

### 4. Image-to-3D

**TripoSR.** "Released under the MIT license, which includes the source code, pretrained models"; `python run.py image.png --output-dir output/`, with `--bake-texture`; about 6 GB of GPU memory by default; install notes mention CUDA only, with a CPU fallback for its mesh step ([README](https://github.com/VAST-AI-Research/TripoSR)). Weights 1.68 GB, MIT ([files](https://huggingface.co/stabilityai/TripoSR/tree/main)). Inferred: it is the oldest model here (early 2024) and gives the roughest shapes.

**Stable Fast 3D and SPAR3D.**
- SF3D gives "good meshes ... alongside textures with UV unwrapping" and predicts material parameters; Mac support is "experimental"; "We recommend running the CPU version if your system has less than 32GB of unified memory"; command `python run.py image.png --output-dir output/` writes a GLB ([README](https://github.com/Stability-AI/stable-fast-3d)). Weights 4.0 GB, gated ([files](https://huggingface.co/stabilityai/stable-fast-3d/tree/main)).
- SPAR3D: Mac support experimental, "tested on M4 max 36GB", macOS 15.2 or later; 10.5 GB of memory by default, about 7 GB in low-memory mode ([README](https://github.com/Stability-AI/stable-point-aware-3d)). Weights 7.3 GB, gated ([files](https://huggingface.co/stabilityai/stable-point-aware-3d/tree/main)).
- Both are under the Stability AI Community License: free while annual revenue stays under USD 1,000,000; "You own any outputs generated from the Models"; commercial users "must register with Stability AI" ([licence](https://stability.ai/community-license-agreement)).

**Hunyuan3D-2, 2mini, 2.1 — blocked by licence.**
- The licence opens with "THIS LICENSE AGREEMENT DOES NOT APPLY IN THE EUROPEAN UNION, UNITED KINGDOM AND SOUTH KOREA"; it grants rights "for the Territory only"; and "You must not use, reproduce, modify, distribute, or display the Tencent Hunyuan 3D 2.0 Works, Output or results ... outside the Territory" ([2.0 LICENSE](https://github.com/Tencent-Hunyuan/Hunyuan3D-2/blob/main/LICENSE)). Version 2.1 has the same wording ([2.1 LICENSE](https://github.com/Tencent-Hunyuan/Hunyuan3D-2.1/blob/main/LICENSE)).
- Technically it would be attractive: "Hunyuan3D 2.0 supports Macos, Windows, Linux", 6 GB for shape and 16 GB for shape plus texture ([2.0 README](https://github.com/Tencent-Hunyuan/Hunyuan3D-2)); 2.1 needs 10 GB for shape, 21 GB for texture, 29 GB for both ([2.1 README](https://github.com/Tencent-Hunyuan/Hunyuan3D-2.1)).
- Inferred: a game on public GitHub Pages is displayed in the EU, so outputs of these models cannot go in it, wherever the owner lives.

**TRELLIS and TRELLIS.2.**
- TRELLIS v1: "tested only on Linux", "An NVIDIA GPU with at least 16GB of memory is necessary"; MIT ([README](https://github.com/microsoft/TRELLIS)).
- TRELLIS.2: "tested only on Linux", "An NVIDIA GPU with at least 24GB of memory is necessary"; "This model and code are released under the MIT License", with separate terms for some dependencies ([README](https://github.com/microsoft/TRELLIS.2)). Weights 16 GB ([files](https://huggingface.co/microsoft/TRELLIS.2-4B/tree/main)).
- Its image encoder, DINOv3, has its own Meta licence: a royalty-free licence "to use, reproduce, distribute, copy, create derivative works of" the materials, with trade-control and other conditions, and no non-commercial clause in the grant ([DINOv3 licence](https://github.com/facebookresearch/dinov3/blob/main/LICENSE.md)); the weights need manual approval ([model page](https://huggingface.co/facebook/dinov3-vitl16-pretrain-lvd1689m)).
- Mac port `trellis-mac` (MIT, third party): "400K+ vertex meshes with baked PBR textures from a single image in ~5 minutes 13 seconds on M4 Pro (24GB)"; memory "peaks at around 18GB"; about 15 GB of downloads; output "may have small holes"; it recommends Xcode's Metal toolchain; it downloads RMBG-2.0, which is "CC BY-NC 4.0 (non-commercial ...)" ([README](https://github.com/shivampkumar/trellis-mac)).
- Mac port `mlx-spatial` (MIT, third party, version 0.0.3): command-line tools per pipeline; for TRELLIS.2, "textured GLB export works; texture and mesh quality are actively improving" ([PyPI page](https://pypi.org/project/mlx-spatial/)); its 8-bit bundle is 11.3 GB under mixed licences ([files](https://huggingface.co/appautomaton/trellis2-mlx-8bit/tree/main)).
- ComfyUI now has TRELLIS.2 as core nodes with an 8-bit model file (5.25 GB) plus two VAEs, DINOv3 and a background remover ([tutorial](https://docs.comfy.org/tutorials/3d/trellis2), [files](https://huggingface.co/Comfy-Org/TRELLIS.2/tree/main)). The tutorial does not say whether it runs on Apple Silicon. Its background remover, BiRefNet, is MIT ([model page](https://huggingface.co/ZhengPeng7/BiRefNet)).

**Others.** InstantMesh: Apache-2.0, "We recommend ... CUDA>=12.1", no Mac path ([README](https://github.com/TencentARC/InstantMesh), [model page](https://huggingface.co/TencentARC/InstantMesh)). SAM 3D Objects: "licensed under SAM License", weights 13 GB with manual approval ([README](https://github.com/facebookresearch/sam-3d-objects), [model page](https://huggingface.co/facebook/sam-3d-objects)).

**What to expect (inferred, from the facts above).**
- The outputs are one fused mesh: no separate wheels, doors or glass, no skeleton. The `trellis-mac` example is about 800K triangles before simplification, so every result needs heavy reduction before it can run on a phone.
- The back of the object is invented from one picture; flat, clean surfaces such as car bodies tend to come out lumpy.
- So image-to-3D cannot supply the truck, the car or the people that physics acts on. It can fill in small static background props, if the disk and memory cost is accepted.
- With 24 GB of memory and an 18 GB peak, TRELLIS.2 leaves almost no room for anything else on this computer.

### 5. Texturing inside Blender

**StableGen.**
- "A Blender add-on that textures meshes and whole scenes with diffusion models"; it "renders guidance images from cameras in your scene, sends the work to a ComfyUI server ... and projects the results back onto the meshes"; it can bake the result "PBR maps included, into UV textures" and export glTF ([README](https://github.com/sakalond/StableGen)).
- Requirements: "Blender 4.2 to 4.5, or 5.1 and later"; "Windows, Linux, or macOS on Apple Silicon"; "An NVIDIA GPU is preferred: about 8 GB of VRAM for SDXL, and 16 GB or more for Qwen Image"; "10 GB to over 50 GB of disk space for models ... plus about 5 GB for StableGen's own ComfyUI" ([README](https://github.com/sakalond/StableGen)). The installed Blender 5.3 is inside that range.
- Its automatic ComfyUI install is "Tested on Windows so far"; a command-line installer exists (`python installer.py <path to ComfyUI> --packages 3,8`) ([README](https://github.com/sakalond/StableGen)).
- Version 0.5.0 was released on 2026-11-04 with a macOS arm64 build ([releases](https://github.com/sakalond/StableGen/releases)).
- Licence: GPL-3.0; it warns that Qwen Image 2.1 and Bria FIBO 2.0 are non-commercial and that DINOv3 "has its own license"; "Qwen Image Edit and SDXL are not affected" ([README](https://github.com/sakalond/StableGen)). Its PBR maps come from Marigold, with StableDelight as one albedo source ([wiki](https://github.com/sakalond/StableGen/wiki/PBR-maps)).
- Inferred: with the SDXL preset this is the most promising way to re-skin a plain free model (a car, a person's clothes) with a consistent, licence-clean texture. It is a Blender add-on, so an agent would drive it through Blender's Python; how well that works without the panel is untested.

**Dream Textures.** GPL-3.0; "tested with CUDA and Apple Silicon GPUs" ([README](https://github.com/carson-katri/dream-textures)). The last release is 0.4.1 from 2024-08-26, with builds named for Blender 4.1 ([releases](https://github.com/carson-katri/dream-textures/releases)). Inferred: it is unlikely to load in Blender 5.3 and is superseded by StableGen.

### 6. Apple Object Capture

- "In iOS 17 and later, and macOS 12 and later, to create a 3D object from a series of photographs, submit the images to RealityKit using a PhotogrammetrySession"; it is "only available on Mac computers that meet the minimum requirements ... including a GPU with at least 4 GB of RAM and ray tracing support"; the code must check `PhotogrammetrySession.isSupported`; the output is a USDZ file ([Creating 3D objects from photographs](https://developer.apple.com/documentation/realitykit/creating-3d-objects-from-photographs)).
- Detail levels on macOS: preview (<25k triangles, 1024² textures), reduced (<50k, 2048²), medium (<100k, 4096²), full (<250k, 8192²), raw (<30M). At full it creates "a single diffuse map, normal map, ambient occlusion map, roughness map, and displacement map"; the lower levels give diffuse, normal and ambient occlusion ([Request.Detail](https://developer.apple.com/documentation/realitykit/photogrammetrysession/request/detail)).
- Apple publishes a sample command-line app, listed for macOS 13 and Xcode 15.2 or later ([sample](https://developer.apple.com/documentation/realitykit/creating-a-photogrammetry-command-line-app)).
- Limits: "Avoid objects that are very thin in one dimension, highly reflective, transparent, or translucent"; neighbouring photos need "a 70% overlap or more" ([Capturing photographs](https://developer.apple.com/documentation/realitykit/capturing-photographs-for-realitykit-object-capture)).
- Inferred: the "reduced" and "medium" levels match a phone budget directly. It suits matte street objects the owner can walk around (bins, barriers, bollards, a wall, a tree trunk) and not cars or shop windows. Real logos, number plates and passers-by in the photos would need removing. Full Xcode is not installed; whether the API builds with the Command Line Tools alone is untested.

### 7. Sky and environment

- Text2Light, the open text-to-HDR-panorama project found, is under the S-Lab License: "Redistribution and use for non-commercial purpose" only ([LICENSE](https://github.com/FrozenBurning/Text2Light/blob/master/LICENSE)).
- Poly Haven's HDRIs are CC0: "You can use our assets for any purpose" ([licence page](https://polyhaven.com/license)).
- Inferred: the other panorama add-ons for image models output ordinary 8-bit pictures. Without the real brightness range of the sun and sky they cannot light a scene, which is the whole job of the environment map in a baked-lighting pipeline. AI adds nothing here that a CC0 HDRI does not do better.

### 8. People

- MPFB is "a free and open source human generator for Blender" and needs Blender 4.2 or later ([repo](https://github.com/makehumancommunity/mpfb2)). Code is GPLv3; the assets "have been released under CC0 1.0 Universal"; and "there is no limitation on what you can do with this combined output" ([LICENSE.md](https://github.com/makehumancommunity/mpfb2/blob/master/LICENSE.md)).
- Varying a face or clothes is a picture-editing job: FLUX.2 klein 4B does editing in the same Apache-2.0 model (`mflux-generate-flux2-edit`) ([mflux FLUX.2 README](https://github.com/mflux-community/mflux/blob/main/src/mflux/models/flux2/README.md)); SDXL has an inpainting model ([model page](https://huggingface.co/diffusers/stable-diffusion-xl-1.0-inpainting-0.1)).
- Inferred: editing a flattened texture sheet directly tends to break at the seams; projecting onto the model (StableGen) avoids that. Faces made by an image model are not copies of a real person by design, but nothing guarantees it; a quick look for resemblance to public figures is wise before publishing.

## Licence summary

**Tools.** GPL or AGPL on a tool does not reach its output: "The output of a program is not, in general, covered by the copyright on the code of the program" ([GPL FAQ](https://www.gnu.org/licenses/gpl-faq.html#GPLOutput)). That covers ComfyUI, chaiNNer, StableGen, DeepBump, Dream Textures, Upscayl and the MPFB code.

**Weights that allow use in a published, possibly commercial game (verified above).**

| Weights | Licence | Condition to remember |
|---|---|---|
| Real-ESRGAN | BSD-3 repository | Keep the notice if the weights are redistributed (they are not shipped with the game) |
| FLUX.2 klein 4B, Z-Image Turbo, SeedVR2, Depth Anything V2 Small, StableDelight, ControlNet Union SDXL | Apache-2.0 | None on outputs |
| Kandinsky ImageSR 2.0, TripoSR, TRELLIS.2, BiRefNet, MatFuse | MIT | None on outputs |
| SDXL base and inpainting, Marigold | OpenRAIL++-M | Use restrictions list; licensor claims no rights in output |
| Stable Fast 3D, SPAR3D | Stability Community | Under USD 1M revenue; register for commercial use; you own outputs |
| MPFB assets | CC0 | None |

**Weights flagged: non-commercial, research-only or territory-limited.**

| Weights | Problem |
|---|---|
| Hunyuan3D-2, 2mini, 2.1 | Licence excludes the EU, UK and South Korea, including display of outputs |
| CHORD | Research-only |
| Apple Depth Pro | Research-only |
| IP-Adapter FaceID | Research-only |
| Qwen-Image 2.1 | Research licence |
| FLUX.1 dev, FLUX.2 klein 9B | Non-commercial |
| FLUX 3 Image Klein | Revenue-capped community licence (not read directly) |
| SDXL-Turbo | Non-commercial |
| Depth Anything V2 Large | CC-BY-NC |
| RMBG-2.0 (pulled in by `trellis-mac`) | CC-BY-NC |
| UltraSharp, Remacri upscale models | CC-BY-NC-SA |
| Text2Light | Non-commercial |
| StableMaterials | "openrail" tag without licence text: unclear |

The game is free today, so "non-commercial" weights would not be breached today. They are flagged because the brief asks to keep a later commercial release possible, and assets made now would have to be redone.

## A first trial kit that fits the disk

Inferred from the sizes above: about 8 GB of model files, plus the Python packages each tool installs (size not known). That leaves almost nothing of the 12 GB free, so freeing disk first is advisable.

| Step | Tool | Disk |
|---|---|---|
| Normal and height maps | DeepBump command line | small |
| Enlarge poor textures | Real-ESRGAN weights (67 MB) through `upscayl-bin` or the ncnn build | under 0.1 GB |
| Make and edit pictures | mflux + FLUX.2 klein 4B at 4-bit | 4.6 GB |
| Roughness and metallic guess | Marigold IID Appearance, half-precision files | about 2.6 GB |

## Open points

**Could not be verified on a primary source.**

- Whether the 2022 Real-ESRGAN macOS build or the Upscayl engine runs correctly on Apple Silicon. Neither page names Apple chips.
- The download size of SeedVR2 through mflux (the quantised repositories did not answer without login).
- The text of the FLUX Kommunity License (behind a login); only mflux's summary was read.
- Which OpenRAIL text applies to StableMaterials.
- The disk size of DeepBump and of the Python packages that mflux, Marigold and ComfyUI install.
- Whether ComfyUI's built-in TRELLIS.2 nodes run on Apple Silicon.
- Whether StableGen's automatic ComfyUI install works on macOS ("Tested on Windows so far").
- Whether DeepBump's Blender add-on loads in Blender 5.3 (the command line does not depend on Blender).
- The licence that covers DeepBump's model file specifically; the README only says the repository is GPL.

**Only a trial can settle.**

- Real speed on the fanless M4 Air. Every timing found was measured on an M4 Pro, M-Max or better.
- Whether the upscalers visibly improve the specific free assets chosen, at phone texture sizes.
- Whether DeepBump normals and Marigold roughness look right under the baked lighting, compared with maps that ship with good free assets.
- Whether FLUX.2 klein 4B or Z-Image Turbo can draw convincing blood, wounds and torn clothing as decals or texture edits, and whether the 4-bit versions are good enough.
- Whether StableGen can be driven from a Blender Python script without its panel, and whether the SDXL preset fits in 24 GB next to Blender.
- Whether Object Capture builds and runs with the Command Line Tools alone, and how its "reduced" models look in the scene.
- Whether any image-to-3D result survives reduction to a phone-sized mesh well enough to be a background prop.

**Decisions for the owner.**

- How much disk can be freed. It decides whether anything beyond the first trial kit is on the table.
- Whether a later commercial release is a real possibility. If not, several flagged weights become usable, though the Hunyuan3D territory limit still applies.
- Whether Stability's licence conditions (registration, revenue cap) are acceptable for Stable Fast 3D.
