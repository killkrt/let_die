# Baked light by script

Type: research
Status: resolved

## Question

Can an agent assemble the scene and compute its lighting entirely through scripts, and how do moving objects get lit?

- Assembling a scene from ready-made assets and baking its lighting with Blender run without its interface: what works by script, what still needs a hand, how long a bake takes on a MacBook Air M4 with 24 GB.
- Getting the baked lighting into three.js on WebGL 2: file format, second texture coordinates, how three.js applies a lightmap, known pitfalls.
- ADR 0002 says objects that physics can move get no lightmap and are lit by light probes and an environment map. What three.js on WebGL 2 really offers for that today, what has to be built by hand, and how such objects get believable shadows and contact with the ground.
- Free alternatives to Blender for the bake, if any is clearly better suited to scripting.

## Answer

Resolved 2026-12-27 by a research agent. Full findings, with a source on every claim: branch `research/baked-light-by-script` (commit `1dc249d`), file `docs/research/baked-light-by-script.md`. Read it with `git show research/baked-light-by-script:docs/research/baked-light-by-script.md`. The scripted bake was measured on the owner's Mac with a toy scene (Blender 5.3, three.js r188); the three.js facts were read in its source and documentation.

- **Yes, the whole bake runs by script.** With Blender run without its interface: importing assets, placing them, making the second set of texture coordinates, one shared lightmap for 22 objects, baking on the Mac's graphics chip, saving and exporting all worked.
- **Bake time is small on a toy scene:** about 70 seconds for a 2048 lightmap at good quality, about 20 seconds for a quick one. Real assets will be slower.
- **A lighting-only bake is not cleaned of noise by Blender.** Its noise filter works only on the bake that also contains surface colour, which is not a lightmap. More samples, or a separate cleaning step, are needed.
- **The lightmap travels as a side file.** glTF has no place for it; it is attached in code, on the second set of texture coordinates, as a high-range image.
- **ADR 0002's "lit by light probes" no longer matches three.js.** In r188 the old light probe lights nothing. Its replacement on WebGL 2 is a grid of probes computed in the browser from the scene, which gives moving objects light that changes with their position.
- **three.js adds all light sources together.** A lightmap, the environment light and the probe grid sum on the same surface, lights cannot be limited to some objects, and real-time shadows only darken real-time lights. So a moving object cannot cast a shadow into baked sunlight, and light kept in two places is counted twice.
- **Ground contact has ready pieces** (a real shadow, a shadow-only surface, a soft contact shadow, a blob), but there is no ready "real-time shadow over a lightmap" mode.
- **No free alternative is clearly better than Blender** for a scripted bake.

The main decision this leaves for the spec is the light split: either the sun stays real-time and only the rest is baked (moving objects then cast real shadows), or everything is baked (cheaper, but moving objects need a contact trick). It changes what the bake script produces.

Only a prototype settles: real bake time with the real assets, which light split looks right and runs well on a phone, how to stop static objects being lit twice, the probe grid's cost on a phone, and which ground-contact technique is believable next to baked light.
