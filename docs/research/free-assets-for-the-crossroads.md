# Free assets for the crossroads

Research for milestone 2 (photorealistic Scenario 1). Question: which free sources offer photorealistic, ready-made assets good enough for a street crossroads, and what does each licence allow, given that the repository is public and the game is served from GitHub Pages?

Checked on 2026-12-27. Every claim carries its source. Two marks are used throughout:

- **[verified]** — read on the owner's own page, licence text or public API on that date.
- **[inferred]** — my reading of a verified text, or a fact I could not read on a primary source. Treat as a lead, not as a fact.

Quotes were captured by automated page fetches and by direct calls to the sources' public APIs; re-read the linked page before relying on an exact wording. Nothing here is legal advice.

## Answer in brief

1. **Two sources cover almost everything except vehicles, with no strings attached: Poly Haven and ambientCG.** Both are CC0: raw files may sit in a public repository, no credit is needed, any modification is allowed. Poly Haven has the road and pavement textures, the urban HDRIs, a modular apartment facade kit, street lamps, a hydrant, a concrete road barrier, a metal bin and an outdoor café table-and-chairs set. ambientCG adds asphalt, road, paving, facade materials and road-marking decals.
2. **Vehicles are the gap.** No CC0 source has a photorealistic heavy truck, car, van or bicycle. The best free option is **Sketchfab models under CC BY 4.0**: plenty of cars, vans, bicycles and some trucks, credit required. A second lead for an unbranded heavy truck is the **CARLA simulator** asset set (CC BY 4.0), which needs an export out of Unreal Engine.
3. **Wheeled bins and a roadworks (plastic) barrier are also missing from the CC0 sources**; Sketchfab CC BY has several of each.
4. **CC BY is workable for this game.** The licence lets credit be given "in any reasonable manner based on the medium, means, and context", so a credits page outside play plus a credits file in the repository should do. Each credit needs the author, the licence, a link to the source and a note that the model was modified.
5. **The big "free" libraries are not usable here.** Fab (including Quixel Megascans, free again since November 2026), Blendkit's Royalty Free assets, CGTrader and TurboSquid free items all forbid handing out the raw files. A public repository and plain `.glb` files on GitHub Pages do exactly that. TurboSquid even names WebGL: only Unity, Unreal and Lumberyard exports are allowed.
6. **On Sketchfab, trust the licence field, not the title.** Many models titled "CC0" are in fact published under CC BY or under Sketchfab's "Free Standard" licence, which forbids redistribution. Real CC0 on Sketchfab is almost only museum scans.
7. **Modification, including by AI tools:** unrestricted for CC0; allowed for CC BY as long as the change is stated. Avoid Sketchfab models tagged "NoAI", and avoid CC licences with ND (no sharing of modified versions), NC (non-commercial) or SA (share-alike).
8. **Real car brands are a separate risk** that no copyright licence removes: CC licences do not cover trademarks. Prefer unbranded or debranded vehicles.

## 1. What "may sit in a public repository" means

A public GitHub repository hands the raw files to anyone: GitHub's terms say that by making a repository public "you agree to allow others to view and 'fork' your repositories", and that you grant other users a licence to "use, display, perform and reproduce (by forking) Your Content". They also say "If you post Content you did not create, you are responsible for ensuring you have the right to post it." [verified] ([GitHub Terms of Service, D.3 and D.5](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service))

A three.js game served from GitHub Pages downloads plain `.glb`/texture files that anyone can save. So the licence must allow **redistribution of the asset itself**, not only "use inside a product". This single test removes most marketplace licences (section 3).

Practical limits of the hosting, relevant to texture sizes: a published Pages site "may be no larger than 1 GB", source repositories have "a recommended limit of 1 GB", and there is "a soft bandwidth limit of 100 GB per month". [verified] ([GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits))

## 2. The licences, one by one

| Licence | Raw files in a public repo / on Pages | Credit | Modify (incl. AI tools) |
|---|---|---|---|
| **CC0 1.0** | Yes | Not required | Yes, no conditions |
| **CC BY 4.0** | Yes | Required: author, licence, link, note of changes | Yes; must say it was modified |
| **CC BY-SA 4.0** | Yes | As CC BY | Yes, but the modified asset must stay BY-SA — avoid |
| **CC BY-ND 4.0** | Unmodified only | As CC BY | Modified versions may not be shared — unusable |
| **CC BY-NC (any)** | Only while non-commercial — avoid | As CC BY | Yes |
| **OGA-BY 3.0/4.0** (OpenGameArt) | Yes | Required | Yes |
| **Fab Standard License** | **No** | Not required | Yes, to put into a project; AI terms not verified |
| **Sketchfab Standard / Free Standard** | **No** | Not generally | Yes, but not to redistribute |
| **Blendkit Royalty Free** | **No** | Not required | Yes |
| **CGTrader Royalty Free** | **No** | — | "No AI" variant forbids AI training |
| **TurboSquid 3D Model License** | **No** (and no three.js WebGL) | — | Yes; no machine-learning use of imagery |
| **ShareTextures "custom CC0"** | Ambiguous | Not required | Yes |

Sources for each row follow.

### CC0 1.0

- You can "copy, modify, distribute and perform the work, even for commercial purposes, all without asking permission". [verified] ([CC0 deed](https://creativecommons.org/publicdomain/zero/1.0/))
- CC0 does not touch trademark or patent rights, nor other people's publicity or privacy rights, and you must not imply the author endorses your use. [verified] ([CC0 deed, "Other Information"](https://creativecommons.org/publicdomain/zero/1.0/))
- AI tools: nothing in CC0 restricts how the work is modified. [inferred from the deed]

### CC BY 4.0

- Grant: to "reproduce and Share the Licensed Material, in whole or in part" and to "produce, reproduce, and Share Adapted Material" (Section 2(a)(1)). "Share" means providing material to the public by any means. So redistribution in a public repository and modification are both allowed. [verified] ([CC BY 4.0 legal code](https://creativecommons.org/licenses/by/4.0/legalcode.en))
- Credit (Section 3(a)(1)): keep the creator's identification, a copyright notice, a notice referring to the licence, the warranty disclaimer notice and a link to the material where reasonably practicable; "indicate if You modified the Licensed Material"; and state that the material is under this licence, with its text or a link. [verified] ([CC BY 4.0 legal code](https://creativecommons.org/licenses/by/4.0/legalcode.en))
- Form of the credit (Section 3(a)(2)): "You may satisfy the conditions in Section 3(a)(1) in any reasonable manner based on the medium, means, and context". The same section says that pointing to a resource holding the required information can be reasonable. [verified] ([CC BY 4.0 legal code](https://creativecommons.org/licenses/by/4.0/legalcode.en)) CC's own FAQ confirms: "CC licenses allow for flexibility in the way credit is provided depending on the medium, means, and context". [verified] ([CC FAQ](https://creativecommons.org/faq/))
- **What this means for a game with no text during play** [inferred]: credit does not have to be on screen while playing. A credits page reachable from the game's page (before or after play) and a `CREDITS` file in the repository, each listing title, author, source link, licence link and "modified", is a reasonable manner for this medium.
- Format conversion alone is not a modification in the licence's sense: the licensor authorises use "in all media and formats" and technical changes needed for that do not by themselves create Adapted Material (Section 2(a)(4)). Decimating, retexturing or AI-altering a model does create Adapted Material, which is allowed but must be flagged. [verified for the clause; second sentence inferred] ([CC BY 4.0 legal code](https://creativecommons.org/licenses/by/4.0/legalcode.en))
- You may not add terms or technical locks that restrict what recipients can do with the material (Section 2(a)(5)(B)). A public repository adds none. [verified] ([CC BY 4.0 legal code](https://creativecommons.org/licenses/by/4.0/legalcode.en))
- AI tools: the licence does not restrict which tool makes the adaptation. [inferred]
- Trademarks: "trademark rights are not licensed by the CC licenses". [verified] ([CC FAQ](https://creativecommons.org/faq/))

### The other CC variants

- ND "prohibits the sharing of adaptations of the material". [verified] ([CC FAQ](https://creativecommons.org/faq/)) Since the pipeline always modifies assets and the result sits in a public repository, ND assets are unusable. [inferred]
- Sketchfab's own one-line summaries of the variants (BY-SA: "Modified versions must have the same license"; BY-NC: "No commercial use"; BY-ND: "Modified versions can not be distributed"). [verified] ([Sketchfab licences API](https://api.sketchfab.com/v3/licenses))

## 3. The sources

### Poly Haven — CC0 — the backbone

- **Licence:** "Our assets are all licensed as CC0." "You can redistribute them." "You do not need to give credit", though it is appreciated. [verified] ([Poly Haven licence page](https://polyhaven.com/license))
- Only the assets are CC0. Site content such as logos, example renders and text is protected, and the terms forbid "Web scraping or data mining without express permission". The public API is the intended way to script downloads. [verified for the terms; last sentence inferred] ([Poly Haven licence page](https://polyhaven.com/license))
- **Size of the library:** 522 models, 1,087 HDRIs, 878 textures. [verified] ([Poly Haven API, `assets?t=models`](https://api.polyhaven.com/assets?t=models), [`t=hdris`](https://api.polyhaven.com/assets?t=hdris), [`t=textures`](https://api.polyhaven.com/assets?t=textures))
- **Formats:** models as `.blend`, glTF, FBX and USD with textures at 1k–8k in JPG/PNG/EXR; textures as `.blend`, glTF and MaterialX with separate PBR maps; HDRIs as `.hdr` and `.exr` from 1k to 16k and above. [verified] ([API `files/modular_urban_apartments_facade`](https://api.polyhaven.com/files/modular_urban_apartments_facade), [`files/asphalt_04`](https://api.polyhaven.com/files/asphalt_04), [`files/crosswalk`](https://api.polyhaven.com/files/crosswalk))
- **Quality:** photoscanned or hand-made to film standard, with full PBR map sets. The glTF and `.blend` downloads suit a headless Blender pipeline directly. [inferred from the file listings; not visually inspected]
- **What it has for the crossroads** [verified, asset ids from the models API]:
  - Buildings: `modular_urban_apartments_facade` (118k polygons, 8k textures, door, window, trim and corner modules), `modular_factory_facade`, `rollershutter_door`, `rollershutter_window_01..03`, `modular_fire_escape`, `modular_metal_gutter`, `exterior_aircon_unit`.
  - Street furniture: `street_lamp_01`, `street_lamp_02`, `fire_hydrant`, `modular_street_seating`, `utility_box_01/02`, `water_manhole_cover`, `modular_electricity_poles`, `security_camera_01/02`, `modular_chainlink_fence`.
  - Café: `outdoor_table_chair_set_01` (tagged café/street), `plastic_monobloc_chair_01`, `standing_chalkboard_01`, `CoffeeCart_01`.
  - Barrier: `concrete_road_barrier`, `concrete_road_barrier_02` (concrete, not the plastic roadworks type).
  - Bins: `metal_trash_can`, `trashbag`. No wheeled plastic bin.
  - Vehicles: only `covered_car` (a car under a tarpaulin) and loose tyres and rims. No truck, van or bicycle.
  - Road and pavement textures: about 20 in the asphalt category, 36 road, 38 cobblestone, plus many pavement and paver sets (`asphalt_01..07`, `road_damaged`, `concrete_pavement`, `brick_pavement`, `herringbone_pavement`, …).
  - HDRIs: 226 tagged both outdoor and urban, including street-level daytime ones such as `crosswalk`, `german_town_street`, `palermo_sidewalk`, `piazza_bologni`, `potsdamer_platz`.

### ambientCG — CC0 — surfaces and skies

- **Licence:** all assets are under "Creative Commons CC0 1.0 Universal". You "can copy, modify, distribute and perform the assets, even for commercial purposes, all without asking permission", and you "can include the raw files in your project, for example a video game". "You don't need to give credit". [verified] ([ambientCG licence](https://docs.ambientcg.com/license/))
- **Size and kinds:** 2,975 assets: 2,075 PBR materials, 441 HDRIs, 214 Substance files, 127 decals, 61 atlases, 34 3D models. [verified] ([ambientCG API v2](https://ambientcg.com/api/v2/full_json))
- **For the crossroads** [verified, category counts from the same API]: Asphalt 46, Road 31, Paving Stones 157, Tactile Paving 7, Concrete 62, Bricks 132, Facade 41, Sign 36; decals for Road Lines 69, Manhole Cover 11, Leaking 39, Asphalt Damage, Paving Edge, Tire Tracks; HDRIs: Day Environment 114, Day Sky 144.
- **No street objects:** the 34 3D models are food, a stick and a tree stump. [verified] ([ambientCG API v2](https://ambientcg.com/api/v2/full_json))
- **Formats:** zip archives of JPG or PNG map sets per resolution (1K, 2K, …). [verified from download entries in the API] ([ambientCG API v2](https://ambientcg.com/api/v2/full_json))
- The "Facade" materials are flat textures of building fronts with depth maps, not building models. Useful for distant or background buildings. [inferred from the asset type "Material"]

### Sketchfab — per-model licence — the vehicle source

- **Licences offered** [verified] ([Sketchfab licences API](https://api.sketchfab.com/v3/licenses)): CC BY, CC BY-SA, CC BY-ND, CC BY-NC, CC BY-NC-SA, CC BY-NC-ND (all 4.0), CC0, and Sketchfab's own Free Standard, Standard and Editorial.
- The uploader chooses the licence, and you agree "to adhere to the terms of the license that applies at the time of download". [verified] ([Sketchfab Terms of Use, §4.2.2](https://sketchfab.com/terms))
- **Standard and Free Standard forbid redistribution:** you may not "sell, license, distribute or otherwise make available the Licensed Material as a stand-alone file". [verified] ([Sketchfab Standard licence, §2.2](https://sketchfab.com/licenses)) So only the Creative Commons downloads are usable here.
- **Formats:** each downloadable model offers `glb`, `gltf`, `usdz` and the author's `source` archive. [verified from the `archives` field] ([Sketchfab search API](https://api.sketchfab.com/v3/search?type=models&downloadable=true&license=by&q=european+delivery+van&count=1))
- **Downloads need an account:** the download endpoint answers 401 without authentication, and the terms say API downloads "shall be authenticated" and the authenticated user is "responsible for complying with the terms of the license". [verified] ([Sketchfab Terms of Use, §4.2.4](https://sketchfab.com/terms)) A scripted pipeline therefore needs an API token, or the models are downloaded by hand.
- **CC0 on Sketchfab is almost only museum scans.** Searching downloadable CC0 models in the cars-and-vehicles category returns heritage ships, wagons and aircraft; CC0 searches for truck, lorry, wheelie bin, road barrier return nothing. [verified] ([Sketchfab search API, `license=cc0`](https://api.sketchfab.com/v3/search?type=models&downloadable=true&license=cc0&categories=cars-vehicles&sort_by=-likeCount)) Sketchfab's CC0 option was launched for cultural heritage organisations. [inferred — the blog post could not be fetched; see Open points] ([Sketchfab blog](https://sketchfab.com/blogs/community/sketchfab-launches-public-domain-dedication-for-3d-cultural-heritage))
- **Titles that say "CC0" are often not CC0.** Examples: "FREE Concept Car 004 - public domain (CC0)" by unityfan777 has the licence field "Free Standard"; "[CC0] Garbage Bin - Ready to Unity HDRP" has "CC Attribution"; "Trash Can - CC0 Game Asset" has "CC Attribution-ShareAlike". [verified] ([model record](https://api.sketchfab.com/v3/models/4cba124633eb494eadc3bb0c4660ad7e), [search](https://api.sketchfab.com/v3/search?type=models&downloadable=true&q=cc0+trash+bin)) Where the author's description grants more than the licence field (the concept car's description says "This is public domain (CC0) ... No attribution required"), which one governs is unclear. Safe rule: follow the stricter of the two, or skip the model.
- **AI:** you may not "collect, aggregate, mine, scrape, or otherwise use NoAI Content" in datasets for, in the development of, or as inputs to generative AI programs. This binds only for models tagged NoAI. [verified] ([Sketchfab Terms of Use, §5 item 14 and §15(a)](https://sketchfab.com/terms)) Sketchfab itself says that on a CC-licensed model the tag may not be enforceable outside the platform, because the CC licence "may allow use of the work by generative AI programs regardless of the tag", and it no longer lets creators put the tag on new CC uploads. [verified] ([Sketchfab blog, 21 November 2023](https://sketchfab.com/blogs/community/restricting-generative-ai-use-of-free-models)) Simplest course if AI modification is planned: skip NoAI-tagged models.
- **What is there (CC BY, downloadable)** — candidates found by metadata only (name, face count, texture size, likes); none was opened and judged by eye [verified as listings] ([Sketchfab search API, `license=by`](https://api.sketchfab.com/v3/search?type=models&downloadable=true&license=by&q=truck&sort_by=-likeCount)):
  - Heavy trucks: a "Magirus D serie" family by Randonavt (about 115k–127k faces, 4k textures), "Tatra 815 dump truck" (235k faces), raw photoscans by kryik1023 (2.5M faces), "Tata Signa Cargo Truck" (914 faces, low-poly).
  - Unbranded packs by comrade1280: "Generic civil service vehicles pack" (garbage truck, fire truck, bus, postal van; about 9k–13k triangles each) and "Generic passenger car pack" (ten body types, under 8k triangles each). The author states they bear "minimum to none similarities to real life cars". Low-poly: fine at a distance, weak in close-up.
  - Cars: many high-detail models of real cars (for example "FREE 1975 Porsche 911 (930) Turbo", 241k faces; "(FREE) 1995 Fiat Punto GT", 35k faces).
  - Vans: "European Delivery Van" (21k faces, 4k textures), "Shvan '92" (23k faces, stylised), "Van with Interior (Free Raw Scan)" (2.5M faces).
  - Bicycles: "Classic Bicycle | LowPoly | Game ready" (20k faces), "Bicycle" by longtail (21k), "Vintage Bicycle" (50k), "B'Twin Triban 100 Road Bike" (283k).
  - Wheeled bins: "wheelie bin game asset" (7k faces), "[CC0] Garbage Bin - Ready to Unity HDRP" (7.8k, CC BY), "Dumpster - 4096px²" (33k).
  - Roadworks barriers: "Barrier & Traffic Cone Pack" (5k faces), "Plastic Road Barrier" (80k), "Road Barrier Collection" (3.9k), "street barrier scan" (22k faces, 8k textures).
  - Facades: photogrammetry scans such as "Facade Skrivanova 8, Brno" (94k faces, 8k textures).
- **Quality:** uneven. It ranges from raw multi-million-face scans to low-poly game props, and many "game ready" models are stylised rather than photorealistic. Each candidate must be judged by eye. [inferred]

### Fab and Quixel Megascans — Fab Standard License — not usable in a public repository

- Megascans is free again: on 5 November 2026 Quixel announced that the "full Quixel Megascans library" is free on Fab, and that the updated terms let you "train AI models on Megascans and Megaplants". The post does not name the licence or mention redistribution. [verified] ([Quixel news](https://quixel.com/news/update-megascans-are-going-free-again)) Press reports say Fab acquisitions fall under the Fab Standard License. [inferred, secondary source] ([Digital Production, 13 November 2026](https://digitalproduction.com/2026/11/13/quixel-megascans-free-again))
- Fab Standard License, as summarised by Fab itself: you may "Commercially distribute your Projects with the Fab assets incorporated into it" and "Share the asset (directly, via a private repository or in the Project) with your collaborators"; you may not "Resell or redistribute the asset for free on a standalone basis or allow others to do the same". No credit is required. [verified — but this is Fab's summary, which states it "is not legally binding"; the binding EULA text could not be retrieved] ([Fab licence page](https://www.fab.com/eula))
- **Reading:** the summary allows a *private* repository only, and a public one gives the asset away on a standalone basis. Megascans and every other Standard-licensed Fab asset therefore cannot be committed to this repository. Whether plain asset files served by a public web game count as "incorporated" into a Project is not settled by the summary. [inferred]
- Fab also hosts CC BY listings: "The usage is governed by the terms of the Creative Commons license." Those are as usable as Sketchfab's CC BY models. [verified] ([Fab licence page](https://www.fab.com/eula))

### Blendkit (formerly BlenderKit) — Royalty Free or CC0, per asset

- The site now redirects from `blenderkit.com` to `blendkit.com` and signs itself "Blendkit (formerly BlenderKit)". [verified] ([Blendkit licences](https://www.blendkit.com/docs/licenses/))
- Two licences only. Royalty Free "allows commercial use without mentioning the author" but "doesn't allow for re-sale of the asset in the same form", for 3D models "even if modified". CC0 assets are placed "as completely as possible in the public domain". [verified] ([Blendkit licences](https://www.blendkit.com/docs/licenses/))
- Royalty Free assets must not be extractable: "You are strictly prohibited to redistribute the product without the incorporation in the project" and "you are obligated to secure your project so that the product cannot be separated from your project" (Art. 5.4). [verified] ([Blendkit terms](https://www.blendkit.com/terms-and-conditions-2021/)) The licensing FAQ says the same of games: assets "shouldn't be directly extractable in the distribution". [verified] ([Blendkit licensing FAQ](https://www.blendkit.com/docs/licenses/licensing-faq/)) A public repository and plain files on Pages fail this.
- **Usable part:** only assets individually marked CC0. [inferred]
- Free plan: "24,510 models, 42,552 materials, 1,251 scenes, 5,376 HDRIs". [verified] ([Blendkit pricing](https://www.blendkit.com/plans/pricing/)) How many of those are CC0, and how many are street assets, was not checked.
- Neither the licence page nor the terms mention AI. [verified as an absence] ([Blendkit terms](https://www.blendkit.com/terms-and-conditions-2021/))

### CGTrader free items — Royalty Free — not usable

- "The resale or redistribution by the Buyer of any Product, obtained from the Site is expressly prohibited unless it is an Incorporated Product" (21A.6). In software you "must take all commercially reasonable measures to prevent the end user from gaining access to the Product" (21A.3); in a game the product must be "contained inside a proprietary format" (21A.2). [verified] ([CGTrader terms](https://www.cgtrader.com/pages/terms-and-conditions))
- If the seller sets no licence, Royalty Free applies (20.2); the "Royalty Free License, No AI" variant forbids "machine learning or training of neural network models, including generative AI models" (21B.1). Branded products "may require additional licensing" (20.3). [verified] ([CGTrader terms](https://www.cgtrader.com/pages/terms-and-conditions))

### TurboSquid free items — 3D Model License — not usable

- The licence covers a "download of 3D Model made available at no charge" as well as purchases. [verified] ([TurboSquid 3D Model License](https://blog.turbosquid.com/turbosquid-3d-model-license/))
- Models "must be contained in proprietary formats so that they cannot be opened or imported in a publicly available software application or framework". "WebGL exports from Unity, Unreal, and Lumberyard are permitted. Any other open format ... or other WebGL programs not listed here ... are prohibited from using 3D Models." [verified] ([TurboSquid 3D Model License](https://blog.turbosquid.com/turbosquid-3d-model-license/)) A three.js game loading glTF is exactly the prohibited case.
- "You may NOT use Imagery in machine learning programs without prior authorization from TurboSquid." Branded models may carry an "Editorial Use" label with further limits. [verified] ([TurboSquid 3D Model License](https://blog.turbosquid.com/turbosquid-3d-model-license/))

### OpenGameArt — CC0, CC BY, CC BY-SA, OGA-BY, GPL per asset

- Any art on the site may be used, "Even in commercial projects. Just be sure to adhere to the license terms." Suggested credit when the author gives none: `"[asset name]" by [author name] licensed [license(s)]: [asset url]`, placed "in your game's credits file and on your game's credits screen". [verified] ([OpenGameArt FAQ](https://opengameart.org/content/faq))
- OGA-BY is CC BY without the clause against technical locks; it still requires that you "state that you have used the work and credit the original artist". [verified] ([OpenGameArt FAQ](https://opengameart.org/content/faq))
- **Quality:** aimed at hobby and retro games; little is photorealistic. Not a likely source for this milestone. [inferred, not surveyed]

### Khronos glTF Sample Assets — per-model licence

- Each model carries its own licence, listed in the model table and in the model's README. [verified] ([glTF-Sample-Assets](https://github.com/KhronosGroup/glTF-Sample-Assets), [model list](https://github.com/KhronosGroup/glTF-Sample-Assets/blob/main/Models/Models.md))
- Relevant models [verified] ([model list](https://github.com/KhronosGroup/glTF-Sample-Assets/blob/main/Models/Models.md)): "Car Concept" — CC BY 4.0, © 2024 Darmstadt Graphics Group, an unbranded concept car carrying Khronos logos (the logos are under a separate trademark notice and would have to be removed); "Toy Car" — CC0, a toy; "Cesium Milk Truck" — CC BY 4.0, cartoon-like and flagged as possibly to be removed. No street, building or bicycle models.
- Already in glTF, so no conversion is needed. Good as a pipeline test object; the concept car is a possible "car" if its look fits. [inferred]

### NVIDIA ORCA: Amazon Lumberyard Bistro — CC BY 4.0

- A ready-made street-corner scene: exterior 2,832,120 triangles, "FBX and Falcor scene file", licence "Creative Commons CC-BY 4.0", requested citation "Amazon Lumberyard Bistro, Open Research Content Archive (ORCA)". [verified] ([ORCA: Amazon Lumberyard Bistro](https://developer.nvidia.com/orca/amazon-lumberyard-bistro))
- A possible donor of facades, café furniture and street props, to be cut up and reduced in Blender. What exactly the exterior contains was not verified in text. [inferred]

### CARLA simulator assets — CC BY 4.0 — the lead for an unbranded heavy truck

- "CARLA specific assets are distributed under CC-BY License." [verified] ([CARLA README](https://github.com/carla-simulator/carla/blob/master/README.md)) The content repository's licence file reads "This work is licensed under the Creative Commons Attribution 4.0 International License." [verified] ([carla-content LICENSE](https://bitbucket.org/carla-simulator/carla-content/raw/master/LICENSE))
- The vehicle catalogue includes a "CARLA Motors European HGV (cab-over-engine type)", a firetruck, the "CarlaCola" truck, a Mercedes Sprinter van, a Volkswagen T2 and three bicycles; "CARLA Motors" is the simulator's own brand, while most cars carry real brand names. [verified] ([CARLA vehicle catalogue](https://carla.readthedocs.io/en/latest/catalogue_vehicles/))
- The assets ship as Unreal Engine content, so they need an export step (through the free Unreal Editor or a third-party extractor) before Blender can read them. Whether every asset in the repository is CARLA's own, and so CC BY, was not checked. [inferred]

### Smaller sources

- **The Base Mesh:** "1,250+ base meshes", "100% Free. CC0 License", UV-unwrapped and at real-world scale. Shapes without materials: a base for texturing, not a finished photorealistic asset. [verified] ([thebasemesh.com](https://www.thebasemesh.com/))
- **ShareTextures:** calls its licence "Custom CC0 ... with specific restrictions": "No asset redistribution on other websites, in plugins, or as part of collections without our written permission" and "No automated downloads". Whether a public game repository counts as redistribution "on other websites" is ambiguous; the textures add nothing that Poly Haven and ambientCG lack, so skip. [verified for the quotes; conclusion inferred] ([ShareTextures licence](https://www.sharetextures.com/p/license))
- **Blend Swap:** "All assets are shared under Creative Commons licenses", per item (CC0, CC BY, CC BY-NC, …), in `.blend` format. Not surveyed for vehicles. [verified for the licence statement] ([blendswap.com](https://blendswap.com/))
- **Smithsonian and other museum scan collections:** published as CC0 (for example the Smithsonian's Sketchfab account), but they hold museum objects, not street furniture or vehicles. [verified for the licence label; relevance inferred] ([Sketchfab search API, `license=cc0`](https://api.sketchfab.com/v3/search?type=models&downloadable=true&license=cc0&q=car&sort_by=-likeCount))

## 4. Coverage of what Scenario 1 needs

| Need | Best free option | Licence | Note |
|---|---|---|---|
| Road surface | Poly Haven asphalt/road textures; ambientCG Asphalt, Road | CC0 | Plenty |
| Road markings, manholes, damage | ambientCG decals (Road Lines 69, Manhole Cover 11) | CC0 | Plenty |
| Pavement | Poly Haven pavement/paver sets; ambientCG Paving Stones 157, Tactile Paving 7 | CC0 | Plenty |
| Buildings, facades | Poly Haven `modular_urban_apartments_facade`, `modular_factory_facade`, shutters, fire escape; ambientCG Facade materials for the background | CC0 | Adequate, little variety. More via Sketchfab CC BY scans or the Bistro scene |
| Street furniture | Poly Haven street lamps, hydrant, seating, utility boxes, poles | CC0 | Adequate. No traffic lights or road signs found as models |
| Café table and chairs | Poly Haven `outdoor_table_chair_set_01`, `plastic_monobloc_chair_01` | CC0 | Covered |
| Roadworks barrier | Poly Haven `concrete_road_barrier` (concrete); plastic type from Sketchfab | CC0 / CC BY | Plastic roadworks type only under CC BY |
| Wheeled bins | Sketchfab | CC BY | Thin: a handful of candidates |
| Heavy truck | Sketchfab; CARLA European HGV | CC BY | **Thin** — see section 5 |
| Car | Sketchfab; Khronos Car Concept | CC BY | Many, mostly real brands |
| Van | Sketchfab; CARLA | CC BY | Some |
| Bicycle | Sketchfab | CC BY | Several |
| Sky and environment lighting | Poly Haven HDRIs (226 outdoor urban); ambientCG (114 day environment, 144 day sky) | CC0 | Plenty |

## 5. Where the free offer is thin

**Vehicles.** No CC0 library has a usable photorealistic road vehicle: Poly Haven has one car under a tarpaulin, ambientCG has none, and Sketchfab's CC0 pool is museum pieces (section 3). Everything free and redistributable is CC BY.

**The heavy truck is the hardest item**, and it is the object the whole Scenario turns on. Options, best first:

1. **A CC BY truck from Sketchfab**, chosen by eye. Mid-detail candidates exist (about 100k–250k faces with 2k–4k textures), but most depict real makes and many are older or Eastern European models; the look must be judged per model.
2. **CARLA's "CARLA Motors European HGV"**: CC BY 4.0, a modern cab-over truck under an invented brand. Costs an Unreal Engine export step, and its visual quality was not inspected.
3. **comrade1280's generic packs**: unbranded and CC BY, but low-poly (about 12k triangles for a truck). A fallback for vehicles seen from afar, not for the truck.

For the car, van and bicycle the same CC BY pool is deep enough that a good pick is likely.

**Real brands.** Most detailed free vehicles copy real makes. The model's licence covers only the modeller's copyright: CC licences "do not license trademark or patent rights". [verified] ([CC FAQ](https://creativecommons.org/faq/)) Marketplaces treat branded models as a special case for the same reason (TurboSquid's "Depicted Intellectual Property" and "Editorial Use" label). [verified] ([TurboSquid 3D Model License](https://blog.turbosquid.com/turbosquid-3d-model-license/)) Showing a recognisable real truck killing people in a game adds to that risk. Prefer unbranded models, or remove badges and alter distinctive shapes — which CC BY allows as long as the change is stated. [inferred]

**Also thin:** wheeled bins and plastic roadworks barriers (CC BY only, few candidates), and building variety under CC0 (two modular facade kits).

## 6. Consequences for the pipeline

- **Allowed licences:** CC0 and CC BY 4.0 only. Reject ND, NC, SA, and every marketplace "royalty free" or "standard" licence. [inferred from sections 2–3]
- **Record the licence at download time.** Sketchfab binds you to "the license that applies at the time of download" ([Sketchfab Terms, §4.2.2](https://sketchfab.com/terms)), and authors can change a listing later. Keep, per asset: title, author, source URL, licence, download date. [inferred]
- **Credits:** a `CREDITS` file in the repository plus a credits page linked from the game outside play, listing for each CC BY asset the title, author, source link, licence link and "modified". CC0 assets need no credit; listing them anyway is a courtesy Poly Haven and ambientCG both say they appreciate. [inferred from CC BY 4.0 §3(a); courtesy verified at [Poly Haven](https://polyhaven.com/license) and [ambientCG](https://docs.ambientcg.com/license/)]
- **AI modification:** fine on CC0 and CC BY assets; note it as a modification in the credits for CC BY. Skip Sketchfab models tagged NoAI. [inferred]
- **Size:** source assets come at 4k–8k textures and up to millions of faces. With a 1 GB Pages limit, the repository should hold reduced, compressed outputs, and the download script should fetch the originals. [inferred; limit verified at [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)]

## Open points

- **Fab EULA, binding text.** Only Fab's own non-binding summary could be read; the full EULA loads dynamically and was not retrieved. Not verified: the exact distribution clause, any generative-AI clause, and whether Megascans' new terms differ from the Standard License. The conclusion "no public repository" rests on the summary's words "via a private repository" and "redistribute ... on a standalone basis".
- **Sketchfab CC0 eligibility.** That the CC0 option is reserved for cultural heritage organisations comes from search results about Sketchfab's blog; the blog pages returned empty content. The API results agree with it but do not prove it.
- **Sketchfab attribution guidance and Download API pages** returned empty content; the credit requirements above come from the CC BY 4.0 text itself, not from Sketchfab's wording.
- **Titles versus licence field on Sketchfab** ("public domain (CC0)" in the description, "Free Standard" in the field): which governs is a legal question left open.
- **No model was inspected by eye.** All Sketchfab and CARLA candidates were found through metadata. Photorealism, texture quality, clean geometry and the presence of brand marks are unchecked.
- **CARLA:** the asset format, the export route to Blender, and whether third-party material is mixed into the CC BY content repository were not verified.
- **Bistro scene contents** (which props and furniture the exterior holds) were not verified in text.
- **Smithsonian terms of use, Blender demo files and Blend Swap limits:** the pages refused automated access (HTTP 403) or were not found. Blender's demo files (some CC0, some CC BY) may include a usable car; unchecked.
- **Blendkit:** how many free assets are CC0 rather than Royalty Free, and whether any are street assets, was not counted.
- **Traffic lights and road signs** as 3D models were not found in the CC0 sources; no dedicated search was made on Sketchfab.
- **GitHub's own licence over repository content** (Terms D.4, which the fetched summary says extends to training GitHub's AI models) was not read verbatim; it matters only for assets whose licence restricts AI use, which the CC0/CC BY rule already avoids.
- **Whether a credits page outside play satisfies CC BY** is my reading of "any reasonable manner"; it is common practice but was not confirmed by a ruling or by CC guidance specific to games.
