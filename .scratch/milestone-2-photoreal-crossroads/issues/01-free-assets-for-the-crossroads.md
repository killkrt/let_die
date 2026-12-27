# Free assets for the crossroads

Type: research
Status: resolved

## Question

Which free sources offer photorealistic, ready-made assets good enough for a street crossroads, and what does each licence allow?

- Cover what Scenario 1 needs: road and pavement surfaces, buildings or facades, street furniture, a café table and chairs, a roadworks barrier, wheeled bins, a heavy truck, a car, a van, a bicycle, sky and environment lighting images.
- For each source: what it offers, the quality, the file formats, and the exact licence.
- For each licence: may the files sit in a public repository and be served from GitHub Pages? Is credit required, and in what form (the game shows no text during play)? May the assets be modified, including by AI tools?
- Say plainly where the free offer is thin (vehicles are the likely gap) and what the best free option is there.

## Answer

Resolved 2026-12-27 by a research agent. Full findings, with a source on every claim: branch `research/free-assets-for-the-crossroads` (commit `8c5cee7`), file `docs/research/free-assets-for-the-crossroads.md`. Read it with `git show research/free-assets-for-the-crossroads:docs/research/free-assets-for-the-crossroads.md`. Licences were read on their own pages; no asset was judged by eye, so quality is taken from listings only.

- **Everything except vehicles is covered by two CC0 sources, Poly Haven and ambientCG.** Their files may sit in the public repository, need no credit and may be modified freely. Between them: road and pavement surfaces, facade materials and a modular apartment facade kit, street lamps, a hydrant, a concrete road barrier, a metal bin, an outdoor café table and chairs, road-marking decals, and many outdoor urban sky and lighting images.
- **Vehicles are the gap.** No CC0 source has a photorealistic truck, car, van or bicycle. The best free option is Sketchfab models under CC BY 4.0, which require credit.
- **The heavy truck is the hardest item.** Candidates: CC BY trucks on Sketchfab (mostly real makes), or the unbranded "European HGV" of the CARLA simulator (CC BY 4.0, but it has to be exported from Unreal Engine; that route is unverified).
- **Wheeled bins and plastic roadworks barriers** exist only under CC BY on Sketchfab, a handful of each.
- **Credit for CC BY can live outside play:** the licence asks for credit "in any reasonable manner"; a credits page plus a credits file naming author, licence, source and that the asset was modified. That this is enough for a game is the researcher's reading, not a verified fact.
- **The big "free" libraries are unusable here:** Fab (including Quixel Megascans), Blendkit's royalty-free licence, CGTrader and TurboSquid free items all forbid handing out the raw files, which a public repository does.
- **On Sketchfab trust the licence field, not the title.** Many models titled "CC0" are not. Avoid models tagged "NoAI" and the no-derivatives, non-commercial and share-alike licences.
- **Modifying, including with AI tools:** free on CC0; allowed on CC BY when the change is stated.
- **Real car brands are a separate risk:** the licences do not cover trademarks; prefer unbranded or debranded vehicles.

Not verified: the binding text of Fab's licence; how real any Sketchfab or CARLA candidate looks; CARLA's export route; traffic lights and road signs were not searched.
