# Free realistic people

Type: research
Status: resolved

## Question

Which free sources or tools give realistic people that a web game can use, and what does each licence allow?

- Scenario 1 needs six everyday people: a pedestrian, a person seated at a table, a person waiting at the kerb, a cyclist, a person next to a van, a person walking.
- For each source or tool: realism of body, face, hair and clothes; whether the person comes with a skeleton; file formats and how they reach glTF for three.js; size and detail suited to a phone.
- Free standing, walking, sitting and cycling animations that fit those skeletons, and their licences.
- For each licence: may the files sit in a public repository and be served from GitHub Pages? Is credit required? May the people be shown injured or dead?
- Say plainly how close to photorealistic the best free option gets.

## Answer

Resolved 2026-12-27 by a research agent. Full findings, with a source on every claim: branch `research/free-realistic-people` (commit `5e4f188`), file `docs/research/free-realistic-people.md`. Read it with `git show research/free-realistic-people:docs/research/free-realistic-people.md`. Licences were read on their own pages; nothing was downloaded or converted, and the realism verdicts come from previews and documentation, not from a test.

- **Three sources pass every test** (free, with a skeleton, raw files allowed in a public repository, no rule against showing Harm):
  - **Renderpeople's free scans as listed on Sketchfab, CC BY 4.0.** Scans of real people, 16 to 23 thousand triangles, large textures to shrink. Credit required. The most realistic free option found.
  - **Microsoft Rocketbox, MIT.** 115 avatars with skeletons (40 everyday adults), at most 10 thousand triangles. Keep the MIT notice.
  - **MakeHuman / MPFB, CC0 core assets.** People made to order inside Blender, by script. No credit. The better hair and everyday clothes packs are CC BY.
- **Not allowed in a public repository:** Mixamo, Reallusion, Rokoko, Renderpeople files taken from Renderpeople's own site, Sketchfab and Fab "Standard" licence assets, Daz.
- **Not usable as ready-made people:** Ready Player Me (service closed), Blender's Human Base Meshes (sculpting bases only), MetaHuman (licence not readable; needs Unreal Engine).
- **Animations with clean licences:** Rocketbox's own set (MIT; walking, sitting at a table, waiting), Quaternius Universal Animation Library (CC0), 100STYLE (CC BY 4.0).
- **No free cycling animation was found, and none is needed:** the cyclist in Scenario 1 is stopped. The Scenario needs six bodies, four held postures and one or two walk loops.
- **How close to photorealistic:** the scans should look photographic at the orbit camera's distance on a phone, not in close-up (rigid clothes and hair, frozen faces, lighting baked into the textures). Rocketbox and MakeHuman give a believable video-game person, clearly computer-made up close.
- **The risk of the best option:** the scans are real, recognisable people. CC BY does not cover their personality rights, Renderpeople's own terms forbid "offensive" contexts, and the CC BY label on Sketchfab contradicts those terms. Rocketbox and MakeHuman people are invented, so they are the safe choice for blood and wounds.

Not verified: every conversion route to glTF; whether the scans keep their skeleton when downloaded; Renderpeople's intent (worth one written question to them). A press report says Sketchfab changed owner in August 2026; if models from it are chosen, download them soon and keep the licence evidence. The first download needs a free Sketchfab account, a step for the owner.
