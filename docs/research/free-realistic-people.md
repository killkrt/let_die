# Free realistic people

Research for the milestone 2 planning (photorealistic crossroads). Checked on 2026-12-27.

**Question.** Which free sources or tools give realistic people that a web game can use, and what does each licence allow? In particular: may the files sit in a public repository and be served from GitHub Pages, is credit required, and may the people be shown Injured or Dead with blood and wounds?

## Answer in brief

- **Three sources pass every test** (free, rigged, raw files may be public, no rule against showing Harm):
  1. **Renderpeople's free scans as published on Sketchfab** under CC BY 4.0: six skinned, scanned real people (about 16–23k triangles each). The most realistic free option found. Credit required.
  2. **Microsoft Rocketbox** under MIT: 115 rigged avatars (40 everyday adults), at most 10k triangles, plus a matching animation set (walk, sit at a table, wait). Looks like a good game character, not a photo.
  3. **MakeHuman / MPFB** under CC0: unlimited made-to-order people straight inside Blender, scriptable. Weakest on hair and clothes.
- **Not usable in a public repository:** Mixamo, Reallusion, Rokoko, Renderpeople files taken from renderpeople.com, anything under the Sketchfab or Fab "Standard" licence, Daz. All forbid handing out the raw files, and a public repository does exactly that.
- **Gone or not a ready-made person:** Ready Player Me (service closed), Blender Studio Human Base Meshes (sculpting bases only), MetaHuman (best realism, but its licence text could not be read and it needs Unreal Engine on a desktop to produce the files).
- **Animations with clean licences exist** for walking, standing and sitting: Rocketbox's own set (MIT), Quaternius Universal Animation Library (CC0), 100STYLE (CC BY 4.0), CMU (free, see open points). No free cycling animation was found, but Scenario 1 does not need one: the cyclist is stopped.
- **How close to photorealistic?** With the Renderpeople CC BY scans: photographic at the distance an orbiting camera shows a person on a phone, not in close-up (fixed clothes, solid hair, no facial movement, lighting baked into the textures). With Rocketbox or MakeHuman: a believable video-game person, clearly computer-made when seen up close.
- **Main risk of the best option:** the scans show real, recognisable people. CC BY 4.0 does not license their personality rights, and Renderpeople's own terms forbid "offensive" contexts. Showing them bloodied or Dead is the one use to clear with Renderpeople first. Rocketbox and MakeHuman people are invented, so they carry no such risk.

## How to read this document

Every claim carries one of these marks:

- **[V]** read today on the primary source linked next to it.
- **[S]** seen only as a search-engine snippet of the primary page, because the page itself refused the fetch (HTTP 403 or login wall).
- **[2]** from a secondary source (press, mirror, forum).
- **[I]** my own inference or judgement, not stated by any source.

## What Scenario 1 actually needs

- Six people: a pedestrian midway across the crossing, a person seated at a table, a person waiting at the kerb, a cyclist **stopped** on the cross street, a person standing next to a parked van, a person walking along the far pavement. **[V]** [milestone 1 spec, "Scenario 1"][spec]
- Before being struck, people only hold a posture or move along a straight path; once struck hard they become a ragdoll. **[V]** [spec, "People and Harm"][spec]
- So the need is: six skinned bodies, four held postures (three standing, one seated, one of the standing ones astride a bicycle), and one or two walking loops. A pedalling animation is not needed. **[I]**

## The three licence questions, source by source

| Source | Licence | Raw files in a public repo and on GitHub Pages? | Credit? | Shown Injured or Dead? |
|---|---|---|---|---|
| Renderpeople free models **on Sketchfab** | CC BY 4.0 | Yes | Yes | Licence has no content rule; personality rights of the scanned people are not licensed (see below) |
| Microsoft Rocketbox | MIT | Yes | Keep the copyright and permission notice | No restriction |
| MakeHuman / MPFB core assets | CC0 | Yes | No | No restriction |
| MakeHuman third-party packs | CC BY | Yes | Yes | No content rule |
| VALID avatars | MIT (repository licence file) | Yes | Keep the notice | No restriction |
| Quaternius characters and animations | CC0 | Yes | No | No restriction |
| Blender Studio Human Base Meshes | CC0 | Yes | No | No restriction |
| Renderpeople free models **from renderpeople.com** | Renderpeople terms | **No** | No | "offensive" contexts forbidden; violence not named |
| Mixamo characters and animations | Adobe General Terms | **No** | No | No rule found in the sections read |
| Reallusion content | Reallusion Content EULA | **No** | Keep vendor name | Violence not named |
| Rokoko free mocap | Rokoko Terms of Use | **No** | No | Not addressed |
| Sketchfab / Fab "Standard" licence assets | Sketchfab, Fab licence | **No** | No | Sketchfab: "unflattering or controversial" use needs a disclaimer |
| Daz | Daz EULA | **No** (and games need a paid licence) | — | — |
| Bandai Namco motion dataset | CC BY-NC 4.0 | Yes, for non-commercial use only | Yes | No content rule |
| MetaHuman | Unreal Engine EULA | Not verified | Not verified | Not verified |

Why a public repository matters: by making a repository public, the owner agrees "to allow others to view and 'fork' your repositories" and is responsible for having "the right to post" anything they did not create. **[V]** [GitHub Terms of Service, D.3 and D.5][gh-tos] Any licence that forbids handing the files to third parties is therefore broken by committing them. **[I]**

## Sources of people

### 1. Renderpeople free scans on Sketchfab (CC BY 4.0)

**What is there.** Renderpeople's own Sketchfab account lists nine downloadable models, every one labelled "CC Attribution" with the licence URL `creativecommons.org/licenses/by/4.0/`. **[V]** [Sketchfab API, models of user `renderpeople`][sf-rp]

| Model | Kind | Triangles | Clothes |
|---|---|---|---|
| [Eric Rigged 001][sf-eric] | rigged, T-pose | 20,542 | waistcoat, shirt, tie |
| [Carla Rigged 001][sf-carla] | rigged | 19,988 | business |
| [Claudia Rigged 002][sf-claudia] | rigged | 21,492 | business |
| [Nathan Animated 003][sf-nathan] | walking loop baked on a skeleton | 21,506 | T-shirt, jeans |
| [Sophia Animated 003][sf-sophia] | animation baked on a skeleton | 16,475 | top, jeans |
| [Manuel Animated 001][sf-manuel] | dancing loop baked on a skeleton | 23,406 | tagged "casual" |
| Dennis Posed 004, Mei Posed 001, Fabienne & Percy 001 | static, no skeleton | 100k–200k | business; mother and child |

Triangle counts and licence labels: **[V]** Sketchfab API. Clothes: **[V]** for Eric, Nathan and Sophia (thumbnails viewed), **[I]** from tags for the others.

- **Realism.** These are photogrammetry scans of real people; the thumbnails look like photographs. **[V]** (viewed) Each is one mesh with "8k high-resolution textures", "Diffuse and Normal maps" and "Alpha maps". **[V]** [Sketchfab description][sf-eric] Expect the usual limits of a scan: clothes and hair are part of the body surface, the face does not move, the lighting of the scan studio is in the colour texture, and wrinkles stay where they were when a standing scan is bent into a seat. **[I]**
- **Skeleton.** Rigged models include "a digital skeleton that has already been bound to the geometry"; animated ones have the motion "baked onto the skeleton" and "no control rig". **[V]** [Sketchfab descriptions][sf-nathan] Six of the nine are therefore skinned. Bone names and layout were not inspected.
- **Size for a phone.** 16–23k triangles is fine. 8k textures are not: they must be shrunk (1k–2k) in the build script. **[I]**
- **Licence.** CC BY 4.0 grants a "worldwide, royalty-free, non-sublicensable, non-exclusive, irrevocable license", in "all media and formats", and attribution may be given "in any reasonable manner". **[V]** [CC BY 4.0 legal code][ccby] It contains no clause about violent or degrading depictions. **[V]** [same][ccby]
- **Two cautions.**
  - *Which licence applies depends on where the file was downloaded.* Renderpeople's own site says "all free models are subject to the same terms of use as the charged models", and those terms forbid "making the 3D data available in a way that allows third parties to easily download, extract, distribute" it. **[V]** [free models page][rp-free], [terms §4.3(b), version 13.12.2024][rp-terms] The CC BY label exists only on the Sketchfab listings. Sketchfab's terms say the downloader must "adhere to the terms of the license that applies at the time of download". **[V]** [Sketchfab Terms §4.2.2][sf-terms] Reading: a file downloaded from Sketchfab today is under CC BY 4.0, and that grant is irrevocable. **[I]** Whether Renderpeople meant to be this generous is unknown; the models also carry the tag `noai`.
  - *The people are real.* CC BY 4.0 states that "publicity, privacy, and/or other similar personality rights" are not licensed, and moral rights are not either. **[V]** [CC BY 4.0 §2(b)(1)][ccby] Renderpeople's own terms forbid use "in a pornographic, fraudulent, defamatory, offensive, or slanderous context". **[V]** [terms §4.3(a)][rp-terms] Showing a recognisable person Dead and bloodied sits close enough to that line to ask first. **[I]**
- **Getting the files.** Download needs a free Sketchfab account, so the first download is a manual step, not a script. **[I]**

### 2. Microsoft Rocketbox (MIT)

- **What is there.** "115 characters and avatars", "fully rigged", released "under MIT License". **[V]** [repository README][rb] The licence file is the plain MIT text, "Copyright (c) 2020 Microsoft". **[V]** [LICENSE.md][rb-lic] The `Adults` folder holds 40 everyday people (19 women, 21 men); there are also `Children` and `Professions` folders. **[V]** [GitHub API listing][rb-adults] The repository is archived (read-only) but still downloadable. **[V]** [README][rb]
- **Realism.** Sculpted, not scanned; the avatars "represent generic humans that do not exist in reality". **[V]** [Rocketbox paper][rb-paper] The repository's own preview renders show photo-textured clothes and plausible proportions, with faces and hair that read as a video-game character of the early 2010s. **[V]** (two previews viewed: [man][rb-img-m], [woman][rb-img-f]); the "early 2010s" label is **[I]**.
- **Skeleton and face.** About 53–56 body bones and 28 facial bones (the paper gives both body counts). **[V]** [paper][rb-paper] Variants with facial blendshapes ship as separate `_facial.fbx` files. **[V]** [README][rb], [listing][rb-adults]
- **Size for a phone.** Four detail levels: "hipoly" 10,000 triangles, "midpoly" 5,000, "lowpoly" 2,500, "ultralowpoly" 500. Textures "usually" 2048×2048, one for the head and one for the body. **[V]** [paper][rb-paper] Each avatar has colour, normal and specular maps as TGA files. **[V]** [listing][rb-adults]
- **Formats.** FBX exported from 3ds Max. **[V]** [README][rb] Route to glTF: import the FBX in Blender, export glTF. Not tested. **[I]**
- **Licence.** MIT allows use, copy, modify, publish and distribute "without restriction", as long as the copyright and permission notice travel with copies. **[V]** [LICENSE.md][rb-lic] Nothing limits how the avatars are depicted. The paper's table still says "Free for research and academic use", which is older than the MIT release; the MIT file governs. **[I]**

### 3. MakeHuman and the MPFB Blender add-on (CC0)

- **What it is.** MPFB is "a free and open source human character generator for blender" with one-click humanoid mesh, parametric body modelling, automatic rigging and an asset library of clothes, body parts and materials. **[V]** [MPFB about][mpfb-about] It is installed from Blender's extension platform; the latest release named on the download page is 2.0.18. **[V]** [MPFB downloads][mpfb-dl] Because it runs inside Blender, it fits a headless script pipeline. **[I]**
- **Licence.** "All core assets are shared under Creative Commons, CC0"; "You do not need to pay anything, include any copyright notices nor give attribution." The code is GPL (MPFB) and AGPL (MakeHuman), which does not touch the exported people. **[V]** [licence page][mh-lic] Use in a closed-source game is answered "Yes."; a third-party asset under another licence is "your responsibility". **[V]** [MPFB FAQ][mpfb-closed]
- **Asset packs.** CC0 packs include skins (Skins 01 and 02, natural female and male), trousers, shirts, shoes, suits, dresses, hats, glasses, and "Hair 01 (mostly low-poly and stylised hair)". The better hair ("Hair 02, mostly high-poly hair") and the everyday clothes of packs 02 and 03 (long trousers, sneakers, cardigans, bags) are CC BY. **[V]** [asset packs][mh-packs]
- **Realism.** Body shapes are good. The procedural skin ("skin pores") stays inside Blender: the export guide says "most of these materials do not make sense in other applications" and recommends the plain texture-based "GameEngine" material. **[V]** [materials overview][mpfb-mat], [export guide][mpfb-export] The result is a clean computer-made person: skin from a painted texture, simple clothes, card or shell hair. Below a scan, roughly level with Rocketbox, with the advantage that any number of different people can be generated. **[I]** (not rendered during this research)
- **Skeleton.** Rigs on offer: Default, GameEngine ("suitable when exporting to external applications"), CMU MB ("mostly useful if you want to use CMU mocap animations"), Mixamo, Rigify. **[V]** [rigging guide][mpfb-rig]
- **Formats.** The export guide only describes FBX; glTF export through Blender's built-in exporter is the obvious route but is not covered by the MPFB docs. **[V]** [export guide][mpfb-export] / **[I]**
- **Related.** Anny (NAVER) is a body-shape model built on the MakeHuman mesh (code Apache 2.0, MakeHuman data CC0). It outputs a bare mesh and rig, with no skin, hair or clothes described, so it is not a ready-made person. **[V]** [Anny repository][anny]

### 4. VALID avatars (MIT)

- 210 "fully rigged" avatars: 42 base people in five outfits (casual, business, medical, military, utility), 65 facial blend shapes, FBX, made in Autodesk Character Generator; faces are computed averages, not real individuals. **[V]** [VALID paper][valid-paper]
- The repository's licence file is MIT ("Copyright (c) 2022 Tiffany Do"), and its README links community glTF conversions. **[V]** [licence][valid-lic], [README][valid]
- Triangle counts are not stated and the look was not inspected. Whether Autodesk's generator terms really allow relicensing as MIT rests on the paper's own statement that they let the authors "freely edit and distribute generated models". **[V]** [paper][valid-paper]

### 5. Mixamo (not for a public repository)

- Mixamo is governed by Adobe's General Terms plus one-paragraph "Mixamo Additional Terms" whose only clause is a ban on using the content "to directly or indirectly create, train, test, or otherwise improve any machine learning algorithms or artificial intelligence systems". **[V]** [Mixamo Additional Terms, 23 June 2021][mixamo-add]
- The General Terms (effective 3 October 2025) let "Content Files" be used inside the user's own product ("End Use"), but "under no circumstances can you distribute the Content Files on a stand-alone basis, outside of the End Use." **[V]** [Adobe General Terms §3.6][adobe-terms] Mixamo characters and animations fit the definition "Adobe assets provided as part of the Services and Software". **[I]**
- Adobe's own Mixamo FAQ could not be opened (HTTP 403). A search engine's summary of it says characters and animations may be used royalty free for personal, commercial and non-profit projects, video games included. **[S]** [Mixamo FAQ][mixamo-faq] A copy of the FAQ posted on Adobe's community forum by a community member says "really the only thing you can't do is distribute the raw character and animation files" and that credit is not required. **[2]** [forum copy][mixamo-forum]
- **Conclusion.** Raw Mixamo FBX files cannot be committed to a public repository. A game file that merges a Mixamo animation into our own character and is served from GitHub Pages is a grey area: it is "part of the End Use", yet anyone can download the file. **[I]** The AI clause also clashes with the plan to improve assets with local AI tools, depending on how broadly "test, or otherwise improve" is read. **[I]**
- Mixamo's stock characters are mostly stylised game characters rather than everyday people. **[I]** (the catalogue needs a login; not inspected)

### 6. Renderpeople files from renderpeople.com (not for a public repository)

- The free page offers posed, rigged and animated people, "Free Commercial Use", in formats that include FBX and, for the newest posed people, GLB; rigged ones are 10–15k quads with 8k textures. **[V]** [free models page][rp-free]
- The terms allow "computer and video games" but forbid "making the 3D data available in a way that allows third parties to easily download, extract, distribute" it, and forbid "pornographic, fraudulent, defamatory, offensive, or slanderous" contexts and uses against "good morals". **[V]** [terms §4.1–4.3][rp-terms]
- A static web game serves its model files at plain URLs, so even without the public repository this clause is hard to satisfy. **[I]** Use the Sketchfab listings instead (source 1).

### 7. Reallusion (not usable)

- The Content EULA (updated 1 November 2026) allows games only when content is "fully integrated, compiled, or packaged", requires "proprietary, compiled, or encrypted formats", and prohibits "any deployment architecture that permits end-users to extract standalone 3D meshes". It bans use "for machine learning, artificial intelligence (AI) training, fine-tuning, or model validation" and "in any pornographic, defamatory, infringing, or otherwise unlawful manner". **[V]** [Reallusion Content EULA][real-eula]
- That rules out both the public repository and a plain web build. Which free characters Reallusion currently gives away was not checked; Character Creator itself is paid software. **[I]**

### 8. MetaHuman (best realism; licence not verified)

- Epic's licence page sits behind a login and the Unreal Engine EULA page returned HTTP 403, so nothing here was read on the primary source.
- Search snippets of Epic's pages report that MetaHumans can now be used with any engine or creative software, are free for anyone making under 1 million US dollars in revenue, and that from Unreal Engine 5.6 the Unreal Engine EULA applies instead of the old MetaHuman EULA. The wording is the search engine's summary, not a quotation. **[S]** [metahuman.com/license][mh-license], [old MetaHuman EULA][mhc-eula] A June 2025 press headline says the same ("You can now sell MetaHumans, or use them in Unity or Godot"); the article itself refused the fetch. **[2]** [CG Channel][cgc-mh] The old restriction to Unreal Engine therefore seems to be gone, but the rules for publishing the raw files in a public repository were not read.
- Practical obstacles regardless of licence: the characters are authored and exported from Unreal Engine on a desktop computer, are far heavier than the other options, and their hair and skin rely on engine features that would have to be rebuilt for three.js. **[I]**

### 9. Others checked

- **Ready Player Me.** Bought by Netflix; services were to end on 31 January 2026. **[2]** [TechCrunch][rpm-tc] The domain `readyplayer.me` did not resolve today. **[V]** Its avatars were stylised in any case. **[I]**
- **Blender Studio Human Base Meshes.** CC0, version 1.4.1, 49 MB, a `.blend` asset bundle. **[S]** [blender.org demo files][blender-demo] Meant as a base for sculpting, texturing and rigging: no clothes, hair, skin textures or skeleton, so not a ready-made person. **[2]** [CG Channel][cgc-hbm] / **[I]**
- **Other Sketchfab scans.** Free CC BY full-body scans exist (for example `deep3dstudio`: about 100k triangles, static pose, no skeleton). **[V]** [Sketchfab API][sf-deep] They need decimation and rigging, and carry the same real-person caution. A search for free CC0 realistic rigged people returned nothing useful. **[V]** (API searches on the date above) Sketchfab's uploaders warrant that they hold "the right to use an individual's name and likeness", but the downloader has no way to check. **[V]** [Sketchfab Terms §4.4][sf-terms]
- **Sketchfab "Standard" licence and Fab Standard License.** Both forbid distributing the asset "as a stand-alone file" / "on a standalone basis"; Fab allows sharing only "via a private repository". **[V]** [Sketchfab licences][sf-lic], [Fab EULA summary][fab-eula]
- **Daz.** Game use requires a purchased "Game Developer License or an Interactive License Add-On", and content may not be distributed. **[V]** [Daz EULA][daz] Out on budget alone.
- **Quaternius Universal Base Characters.** CC0, six base bodies, 20 hairstyles, about 13k triangles, humanoid rig, glTF. **[V]** [Quaternius][quat-chars] Stylised, not realistic. **[I]**

## Animations and postures

| Source | Licence | What it has | Fits which skeleton | Public repo? |
|---|---|---|---|---|
| Rocketbox animations | MIT | walk (neutral, slow, fast, stroll), run, turn, sit at table and on chair, sit down and stand up, idle and waiting, phone | Rocketbox directly; others need retargeting | Yes |
| Renderpeople "Nathan Animated 003" | CC BY 4.0 | one walking loop, 30 fps | its own body | Yes |
| Quaternius Universal Animation Library | CC0 | 120+ clips: locomotion in 8 directions, sitting, deaths, emotes | its own "universal humanoid rig"; "ready for retargeting" | Yes |
| Mesh2Motion | CC0 (assets), MIT (code) | open-source Mixamo-like tool; clip list not inspected | its own skeletons; exports GLB | Yes |
| 100STYLE | CC BY 4.0 | 100 styles of walking and running, idling, BVH | needs retargeting | Yes |
| CMU mocap | "free for use in research and commercial projects" | very large general library | MPFB has a CMU rig | Yes (see open points) |
| Bandai Namco dataset | CC BY-NC 4.0 | locomotion and daily activities, BVH | needs retargeting | Non-commercial only |
| LAFAN1 (Ubisoft) | CC BY-NC-ND 4.0 | walking, running, falls, BVH | — | No: "NoDerivatives" blocks retargeting **[I]** |
| Mixamo | Adobe General Terms | large library | MPFB has a Mixamo rig | **No** |
| Rokoko free assets | Rokoko Terms of Use | 263 clips | — | **No** |

Sources for the table:

- Rocketbox: "Release of 417 animations compatible with the Microsoft Rocketbox Avatars". **[V]** [README][rb] The three animation folders hold 471 FBX files; the names quoted in the table were read from the listing (for example `m_walk_neutral`, `f_sit_table_idle_neutral_01`, `m_idle_waiting_01`). **[V]** [GitHub API listing][rb-anim] No cycling clip is present. **[V]**
- Quaternius: "Free to use in personal, educational and commercial projects. (CC0 License)", FBX and GLB. **[V]** [Quaternius][quat-anim]
- Mesh2Motion: "The art assets (3d models, rigs, animations) are all licensed under CC0." **[V]** [repository][m2m]
- 100STYLE: "licensed under a Creative Commons Attribution 4.0 International License", BVH at 60 fps. **[V]** [100STYLE][100style]
- CMU: the university's site returned HTTP 503 today. The statement "This data is free for use in research and commercial projects worldwide" and the requested acknowledgement ("The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.") come from the readme of a BVH conversion that reproduces CMU's text. **[2]** [conversion readme][cmu-readme]
- Bandai Namco: both datasets "CC BY-NC 4.0", BVH. **[V]** [repository][bandai], [licence file][bandai-lic]
- LAFAN1: "Creative Commons Attribution-NonCommercial-NoDerivatives 4.0". **[V]** [repository][lafan]
- Rokoko: the page promises use "in any animation, VFX, game, 3D project you want, including for commercial use", but the Terms of Use say "you may not reproduce, distribute, sublicense, rent, lease or lend any Rokoko Asset" unless the asset's own licence says otherwise, limit the licence "to the period in which you have an Account", and ban AI use. The download form asks for name and email. **[V]** [free assets page][rokoko-free], [Terms §5][rokoko-terms]
- Cycling: a web search for a free cycling animation with a clear licence found only paid packs. **[V]** (search on the date above) Since the cyclist is stopped, one posture set by script is enough. **[I]**

Held postures (seated at the table, waiting, astride the bicycle) can be a single frame taken from one of these clips or bone rotations set directly in the Blender script. **[I]**

## Reaching glTF and a phone-sized file

- three.js `GLTFLoader` returns animation clips and supports the compression extensions `KHR_draco_mesh_compression`, `EXT_meshopt_compression` and `KHR_texture_basisu`. **[V]** [three.js GLTFLoader docs][three-gltf]
- Sources and their route: Rocketbox, VALID, CMU-rigged MPFB people: FBX or Blender data, then Blender's glTF exporter. Renderpeople on Sketchfab: Sketchfab normally offers a converted glTF download next to the original file. Quaternius and Mesh2Motion: glTF or GLB directly. **[I]** (no conversion was run)
- Six people at 10–23k triangles each is small for a recent high-end phone. The texture budget is the real cost: Rocketbox ships two 2048 sets per person, Renderpeople 8k. Shrinking and compressing textures belongs in the build script. **[I]**

## How close to photorealistic does free get?

- **Renderpeople CC BY scans: close.** They are photographs of real people wrapped on a mesh. At the distance this game shows a person (an orbiting camera over a crossroads, on a phone screen) they should pass as real. They fail in close-up and in motion: clothes and hair are a rigid shell, faces are frozen, and limbs bent far from the scanned pose stretch the texture. Only six are skinned, and three of those wear office clothes. **[I]**
- **Rocketbox and VALID: a good game character.** Believable silhouettes and clothes, but faces and hair look computer-made as soon as the camera gets near. **[I]** (Rocketbox previews viewed; VALID not viewed)
- **MakeHuman / MPFB: the same level or slightly below**, mainly because of hair and clothes; its strength is variety and a fully scripted pipeline. **[I]**
- **MetaHuman would be the closest**, but it is outside what could be verified and outside a simple scripted pipeline. **[I]**
- Local AI tools could narrow the gap for the MIT and CC0 sources (sharper skin and cloth textures), since those licences set no limit on modification. **[I]**

## What this suggests for the plan

- Use the Renderpeople CC BY scans if realism matters most, after asking Renderpeople the question in the open points; credit them in the game and in the repository.
- Use Rocketbox as the safe choice for people who will be shown with blood and wounds, and as the animation library in any case (MIT, walk and sit-at-table clips included).
- Keep MakeHuman / MPFB as the scripted fallback when a specific body, age or outfit is missing.
- Keep Mixamo, Reallusion, Rokoko and "Standard"-licence store assets out of the repository entirely.

## Open points

1. **Renderpeople's intent.** The CC BY 4.0 label on their Sketchfab listings contradicts the terms on their own site. The label was verified through Sketchfab's API, but nobody at Renderpeople was asked. Worth a short written question: "May the free Sketchfab models be used under CC BY 4.0 in a public open-source web game, including scenes where the person is injured?"
2. **Personality rights of scanned people.** Not a copyright question and not settled by any licence read here. Unknown what the models' releases allow.
3. **Adobe's Mixamo FAQ** could not be opened (HTTP 403). The reading above relies on the General Terms, the Additional Terms, a search snippet and a forum copy.
4. **MetaHuman licence** (metahuman.com/license behind a login, Unreal Engine EULA HTTP 403): the "any engine" change and the rules for public repositories are unverified.
5. **Blender Human Base Meshes** page returned HTTP 403: licence and contents rest on a search snippet and press.
6. **CMU mocap** site returned HTTP 503: the licence wording comes from a mirror's readme.
7. **Nothing was downloaded or converted.** Untested: whether Sketchfab's glTF download keeps the Renderpeople skeleton and walking loop; the bone layout of the Renderpeople rig; whether Rocketbox FBX files (3ds Max Biped) import cleanly into Blender headless; how Rocketbox animations retarget onto other skeletons.
8. **Rocketbox animation count.** The README says 417; the folders list 471 FBX files. Not reconciled.
9. **VALID.** Triangle counts and looks not inspected; the MIT licence depends on Autodesk Character Generator's terms, which were not read.
10. **MakeHuman realism** was judged from its documentation, not from a render. Base mesh and proxy triangle counts were not looked up.
11. **Sketchfab's future.** Press reports that KitBash bought Sketchfab from Epic in August 2026. **[2]** [3DVF][sf-kitbash] The API answered normally today, but download the chosen models soon and keep the licence evidence (listing URL, date, licence label).
12. **Not checked at all:** Avaturn (terms page not found), Meshcapade/SMPL, 3D Scan Store free samples, Truebones mocap, ActorCore free motions, Reallusion's current free characters.
13. **Blood and wounds as a technique** (decals, texture swaps, wound meshes on a skinned body in three.js) is outside this ticket; only the licence side was covered.

[spec]: ../../.scratch/milestone-1-greybox-crossroads/spec.md
[gh-tos]: https://docs.github.com/en/site-policy/github-terms/github-terms-of-service
[sf-rp]: https://api.sketchfab.com/v3/search?type=models&user=renderpeople&downloadable=true
[sf-eric]: https://sketchfab.com/3d-models/eric-rigged-001-rigged-3d-business-man-a46bc9f67aaa415bb4f3241eef900e7f
[sf-carla]: https://sketchfab.com/3d-models/carla-rigged-001-rigged-3d-business-women-acf520f450d14dd799f98a6fede3edf5
[sf-claudia]: https://sketchfab.com/3d-models/claudia-rigged-002-3d-rigged-business-women-c659bd0accab47c6bbe390cf822a2b92
[sf-nathan]: https://sketchfab.com/3d-models/nathan-animated-003-walking-3d-man-143a2b1ea5eb4385ae90a73657aca3bc
[sf-sophia]: https://sketchfab.com/3d-models/sophia-animated-003-animated-3d-woman-dc448c3be0e74f96a55fb475a13433cf
[sf-manuel]: https://sketchfab.com/3d-models/manuel-animated-001-3d-dancing-man-e65e0fef4e0743868c8d5bff36d61116
[sf-deep]: https://api.sketchfab.com/v3/search?type=models&user=deep3dstudio&downloadable=true
[sf-terms]: https://sketchfab.com/terms
[sf-lic]: https://sketchfab.com/licenses
[sf-kitbash]: https://3dvf.com/en/kitbash-acquires-sketchfab-and-artstation-from-epic-games-a-major-turning-point/
[ccby]: https://creativecommons.org/licenses/by/4.0/legalcode.en
[rp-free]: https://renderpeople.com/free-3d-people/
[rp-terms]: https://renderpeople.com/general-terms-and-conditions/
[rb]: https://github.com/microsoft/Microsoft-Rocketbox
[rb-lic]: https://raw.githubusercontent.com/microsoft/Microsoft-Rocketbox/master/LICENSE.md
[rb-adults]: https://api.github.com/repos/microsoft/Microsoft-Rocketbox/contents/Assets/Avatars/Adults
[rb-anim]: https://api.github.com/repos/microsoft/Microsoft-Rocketbox/contents/Assets/Animations
[rb-paper]: https://www.frontiersin.org/journals/virtual-reality/articles/10.3389/frvir.2020.561558/full
[rb-img-m]: https://raw.githubusercontent.com/microsoft/Microsoft-Rocketbox/master/Assets/Avatars/Adults/Male_Adult_01/Male_Adult_01.png
[rb-img-f]: https://raw.githubusercontent.com/microsoft/Microsoft-Rocketbox/master/Assets/Avatars/Adults/Female_Adult_05/Female_Adult_05.png
[mpfb-about]: https://static.makehumancommunity.org/mpfb/about.html
[mpfb-dl]: https://static.makehumancommunity.org/mpfb/downloads.html
[mh-lic]: https://static.makehumancommunity.org/about/license.html
[mpfb-closed]: https://static.makehumancommunity.org/mpfb/faq/use_in_closed_source.html
[mh-packs]: https://static.makehumancommunity.org/assets/assetpacks.html
[mpfb-mat]: https://static.makehumancommunity.org/mpfb/docs/materials/overview.html
[mpfb-export]: https://static.makehumancommunity.org/mpfb/docs/exporting.html
[mpfb-rig]: https://static.makehumancommunity.org/mpfb/docs/characters/rig.html
[anny]: https://github.com/naver/anny
[valid]: https://github.com/xrtlab/Validated-Avatar-Library-for-Inclusion-and-Diversity---VALID
[valid-lic]: https://raw.githubusercontent.com/xrtlab/Validated-Avatar-Library-for-Inclusion-and-Diversity---VALID/main/LICENSE
[valid-paper]: https://arxiv.org/html/2309.10902
[mixamo-add]: https://wwwimages2.adobe.com/content/dam/cc/en/legal/servicetou/Mixamo-Addl-Terms-en_US-20210623.pdf
[adobe-terms]: https://www.adobe.com/legal/terms.html
[mixamo-faq]: https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html
[mixamo-forum]: https://community.adobe.com/t5/mixamo-discussions/mixamo-faq-licensing-royalties-ownership-eula-and-tos/td-p/13234775
[real-eula]: https://www.reallusion.com/Content/EULA/EULA.htm
[mh-license]: https://www.metahuman.com/license
[mhc-eula]: https://www.unrealengine.com/eula/mhc
[cgc-mh]: https://www.cgchannel.com/2025/06/you-can-now-sell-metahumans-or-use-them-in-unity-or-godot/
[rpm-tc]: https://techcrunch.com/2025/12/19/netflix-acquires-gaming-avatar-maker-ready-player-me/
[blender-demo]: https://www.blender.org/download/demo-files/
[cgc-hbm]: https://www.cgchannel.com/2023/06/download-blender-studios-free-human-base-meshes
[fab-eula]: https://www.fab.com/eula
[daz]: https://www.daz3d.com/eula
[quat-chars]: https://quaternius.com/packs/universalbasecharacters.html
[quat-anim]: https://quaternius.com/packs/universalanimationlibrary.html
[m2m]: https://github.com/Mesh2Motion/mesh2motion-app
[100style]: https://www.ianxmason.com/100style/
[cmu-readme]: https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/master/READMEFIRST.txt
[bandai]: https://github.com/BandaiNamcoResearchInc/Bandai-Namco-Research-Motiondataset
[bandai-lic]: https://raw.githubusercontent.com/BandaiNamcoResearchInc/Bandai-Namco-Research-Motiondataset/master/dataset/Bandai-Namco-Research-Motiondataset-2/LICENSE
[lafan]: https://github.com/ubisoft/ubisoft-laforge-animation-dataset
[rokoko-free]: https://www.rokoko.com/mocap/free-mocap-assets
[rokoko-terms]: https://www.rokoko.com/terms-of-use
[three-gltf]: https://threejs.org/docs/pages/GLTFLoader.html
