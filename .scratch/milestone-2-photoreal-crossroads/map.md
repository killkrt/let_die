# Map: Milestone 2 — Photorealistic Crossroads

Label: wayfinder:map

## Destination

Everything needed to write the milestone 2 spec: Scenario 1 (the crossroads) in its photorealistic version — environment, objects, vehicles and people — running on powerful recent iPhones and on desktop. The map is clear when nothing is left to decide before `/to-spec`; the spec itself is written only after milestone 1 is signed off.

## Notes

- **Domain.** Read `docs/GLOSSARY.md`, `docs/adr/0001-*` and `docs/adr/0002-*`, and the milestone 1 spec at `.scratch/milestone-1-greybox-crossroads/spec.md`. Use the glossary's terms.
- **Skills.** Grilling tickets: `grilling` + `domain-modeling`. Research tickets: `research`. Prototype tickets: `prototype`.
- **Talking to the owner.** Follow `CLAUDE.md`: Italian, plain words, every question through the interactive question tool with pros and cons.
- **Planning only.** This map produces decisions, not the photorealistic build.

Steers given by the owner while charting (2026-12-27). They frame every ticket; a ticket may refine them, not silently reverse them:

- **Visuals only.** Audio is planned as a separate effort.
- **Scenario 1 only.** Same rules, same Actions, no new Scenario.
- **People are in.** How far to go on realistic people is decided on this map.
- **Harm is shown plainly.** The owner wants blood and wounds on people; how they look is still open.
- **Ready-made assets, free only.** No money is spent on assets or tools. Assets may be improved by AI tools running locally on the owner's computer (MacBook Air M4, 24 GB of memory, about 11 GB of free disk when charted; Blender and LM Studio are installed).
- **The agent assembles, the owner judges.** The scene is put together and lit through scripts; the owner looks at the result and says what to change.
- **Powerful recent iPhones.** High-end iPhones of the last few years, plus desktop. Android phones left the targets on 2026-12-27: the owner has none to test on (see "What the owner's phones support").
- **Physics follows the models.** Physical shapes are adapted to the realistic models; Scenario 1 is then tuned again and its reference result pinned again.
- **A couple of friends.** Only a few friends of the owner will play; the owner does not want things made complicated (said 2026-12-27, about writing to a model's author).
- **Gate.** Nothing heavy is built or tried before the owner's verdict in milestone 1's ticket 07 (given on 2026-12-27: the gate is open). While milestone 1 tickets are in progress, any prototype stays on its own branch and worktree.

Research findings live on throwaway `research/<name>` branches, in `docs/research/<name>.md`; each research ticket points at its branch.

## Decisions so far

<!-- one line per resolved ticket: gist + link -->

- [Free assets for the crossroads](issues/01-free-assets-for-the-crossroads.md): two CC0 sources (Poly Haven, ambientCG) cover everything except vehicles; truck, car, van, bicycle, wheeled bins and plastic barriers exist free only under CC BY (credit required); the big "free" libraries forbid a public repository.
- [Free realistic people](issues/02-free-realistic-people.md): three usable free sources: scans of real people (most realistic, but recognisable persons and an unclear licence), Microsoft Rocketbox and MakeHuman (invented, safe, less real up close); clean free animations exist for walking, sitting and waiting.
- [Struck bodies and blood](issues/03-struck-bodies-and-blood.md): the simple ragdoll keeps deciding, a skinned person is drawn over it; blood on the body as shader wounds, on the ground as flat patches; the Attempt must record strike events so the Replay can show blood at any step.
- [Baked light by script](issues/04-baked-light-by-script.md): the whole bake runs by script in Blender on the owner's Mac (measured on a toy scene); the lightmap travels as a side file; three.js adds all light together, so the open choice is the light split (sun real-time and the rest baked, or everything baked).
- [What a recent phone can afford](issues/05-what-a-recent-phone-can-afford.md): a starting budget for phones (about 300 to 500 thousand triangles, 150 to 250 MiB of compressed textures, 30 to 50 MB of download); compressed textures are the main saver; ambient occlusion must be baked, no depth of field or motion blur on phones; GitHub Pages allows 1 GB and no Git LFS.
- [What local AI can add](issues/06-what-local-ai-can-add.md): small tools for textures and decals are worth a trial; making 3D models or people with AI is not ready on the owner's computer; free disk (about 12 GB) is the first blocker.
- [The place and the light](issues/08-the-place-and-the-light.md): a lived-in brick town of northern continental Europe, no particular country; late spring or summer, mid-morning sun behind the Opening View, an ordinary quiet morning; bright overcast is the agreed fallback if real shadows are too heavy on phones; reference pictures agreed.
- [How Harm looks](issues/09-how-harm-looks.md): blood without open wounds, shown at the strike and identically in the Replay; dirt on a fallen Unharmed person, blood from Injured up, a spreading pool for Dead; no tint on bodies, colours only in the outcome icons; one camera limit for everyone; adults only, an 18+ game with a symbols-only warning before play; spray is left to the prototype.
- [Who the people are](issues/14-who-the-people-are.md): invented people only, from Microsoft Rocketbox's 40 adults (MIT), MakeHuman in reserve; a starting cast of six is named; no scans of real persons; AI retouch of textures as a trial; if they look false from 3 m the people are improved first, and if that fails the owner decides then.
- [What the owner's phones support](issues/15-what-the-owners-phones-support.md): the owner's iPhone 17 and Mac accept every compressed texture format, including the high-range one for lightmaps (decoded and read back), and textures up to 16384; the owner has no Android phone and took Android out of the targets.
- [The vehicles](issues/12-the-vehicles.md): four CC BY models from Sketchfab: a Renault Premium curtain-sided truck, an invented 1990s hatchback, a pale yellow delivery van and a Dutch bicycle; real shapes with every mark removed, dark glass in the truck, its body shortened towards 7.6 m; if the truck looks false it is improved first, then the owner decides.
- [The verdict of milestone 1](issues/07-the-verdict-of-milestone-1.md): signed off, the game is worth its photorealistic version as it is; struck mannequins are believable, no number changed; two things to take on here: Rush is hard to notice, and on a phone the finger hides the place being aimed at.
- [Where the game is published](issues/10-where-the-game-is-published.md): stays public on GitHub, blood included, with search engines asked not to list it; only reduced files, scripts and a list of originals in the repository, originals on the owner's Mac; an "i" icon on the 18+ warning opens a page with the warning in words, the authors and the licences; no fallback host agreed.

## Not yet specified

- **Shapes from models.** How physical shapes are derived from the chosen models, and how Scenario 1 is tuned and pinned again afterwards. The people and the vehicles are chosen; the truck goes from three axles to two and its body is shortened. Waits on the real files, seen in a first look.
- **Finer Clues.** Which Clues the realistic scene adds (the milestone 1 spec promises them). The place is chosen ("The place and the light" lists what it offers); "The vehicles" ruled out one: nobody can be seen in the truck's cab, dark glass hides it. Still waits on a first look.
- **Wreckage.** Whether vehicles and objects that never bend, break or shed debris look false in a realistic scene, and what to do about it (dents, glass, dust). Waits on a first look.
- **Camera and image treatment.** Tone, and whether the camera limits change now that people have faces. "How Harm looks" settled one limit for every person, struck or not (3 m to start, refined on the prototype). "What a recent phone can afford" found that depth of field and motion blur are not affordable on phones with our renderer; whether desktop gets more is open.
- **People in motion.** Walking, cycling and sitting before being struck. "Who the people are" chose Rocketbox, which ships walking, sitting-at-a-table and waiting motions for its own skeleton; "Struck bodies and blood" found that a motion moving physics bodies must be turned into a per-step table of poses. How that is done, and how the stopped cyclist is posed, is open.
- **Waiting for the download.** How big the game may be and what the player sees while it loads, with no text on screen. "How Harm looks" adds a symbols-only 18+ warning that must be tapped before play; where it sits relative to the loading is open. "Where the game is published" puts an "i" icon on that same screen.
- **Where assets live.** "Where the game is published" settled what goes in the repository (reduced files, scripts, a list of originals) and that originals stay on the owner's Mac. Still open: the folders, the form of the list, and how a rebuild is checked. Waits on a first look.
- **Trees, signs and signals.** Whether the street gets trees in leaf (heavy on phones), and where invented road signs and traffic lights come from; no free model of either was searched for. Waits on a first look.
- **Icons on a realistic scene.** Whether the controls and the aim preview need a new look, and how the player sees the place being aimed at when the finger covers it ("The verdict of milestone 1": the owner suggests an anchor icon slightly below, or another solution).
- **Noticing Rush.** How the player feels that time goes faster during a Gesture, with no text on screen; the owner did not notice it on the desktop ("The verdict of milestone 1").
- **The greybox afterwards.** Whether the plain-shapes view is kept as a tool.
- **ADR 0002's consequences.** "Baked light by script" found that the ADR's "lit by light probes" no longer matches three.js r188 (a probe grid computed in the browser replaces the old probe). The ADR is updated once the light split is chosen, after "A first look at the crossroads". With Android out of the targets, the ADR's reason about Samsung phones no longer applies and its "every powerful modern phone" overstates the aim; the same update should say so.

## Out of scope

- Audio of any kind: a separate effort.
- New Scenarios, a Scenario menu.
- WebGPU (ADR 0002).
- Mid-range, old or low-end phones.
- Android phones: the owner has none to test on, so nothing is promised or checked there (decided in "What the owner's phones support").
- Paid assets, paid tools, commissioned art.
- Accounts, servers, analytics, monetisation.
