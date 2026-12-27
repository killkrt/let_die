# What local AI can add

Type: research
Status: resolved

## Question

Which free AI tools, running locally on the owner's computer, can really improve ready-made assets?

- The computer: MacBook Air M4 (Apple Silicon, no fan), 24 GB of memory, about 11 GB of free disk. Blender and LM Studio are installed.
- Candidate uses: sharpening or enlarging textures, making full material sets from a photo, making a 3D model from pictures, filling gaps where free assets are thin (vehicles, people, clothes), varying faces or clothes.
- For each tool: what it does, whether it runs on this computer and how much disk and time it needs, the quality to expect, whether it can be driven by script.
- For each tool: the licence of the tool and of its model files, and what it says about using the results in a published game.
- Say plainly which uses are worth trying and which are not ready.

## Answer

Resolved 2026-12-27 by a research agent. Full findings, with a source on every claim: branch `research/what-local-ai-can-add` (commit `96f2f79`), file `docs/research/what-local-ai-can-add.md`. Read it with `git show research/what-local-ai-can-add:docs/research/what-local-ai-can-add.md`. Nothing was downloaded, installed or run: speeds and quality are quoted from the tools' authors on other machines, or inferred.

- **Worth trying first, tiny:** DeepBump (normal and height maps from a colour texture, command line) and a Real-ESRGAN upscaler with its original weights.
- **Worth trying next:** one image model through mflux (command line, MIT): FLUX.2 klein 4B or Z-Image Turbo, both Apache-2.0, about 5 to 6 GB each. For textures and decals (clothes, faces, dirt, blood), not whole assets.
- **One trial each, uncertain:** Marigold for roughness and metallic maps; StableGen (Blender add-on projecting generated textures onto a model), which needs 15 GB of disk or more.
- **Not ready on this computer:** making 3D models from pictures. The licence-clean model (TRELLIS.2) officially needs Linux and an NVIDIA card; its Mac ports need about 15 GB of downloads and about 18 GB of memory, and give meshes far too heavy for a phone.
- **Do not use:** the Hunyuan3D family; its licence excludes the European Union, the United Kingdom and South Korea.
- **Not worth it:** AI-made skies (free CC0 ones exist) and Dream Textures (unmaintained).
- **Better than AI where it applies:** Apple Object Capture turns photos of a real object into a model with full materials; good for bins, barriers and kerbs, bad for shiny or glass objects such as cars.
- **People:** no local AI tool makes a usable person with a skeleton. The base is a non-AI human generator (MPFB, CC0 output); AI only varies textures.
- **Licence traps:** many popular model files are research-only or non-commercial; the list is in the findings.
- **Disk is the first blocker:** about 12 GB free. The first two items fit; anything larger needs disk freed first.

Left for the owner, to be picked up by later tickets: how much disk can be freed, and whether a later commercial release is a real possibility (it decides which model files are usable).

Only a trial settles: real speed on this computer, whether the improvements are visible under baked light, and whether the image models can draw convincing blood and wounds.
