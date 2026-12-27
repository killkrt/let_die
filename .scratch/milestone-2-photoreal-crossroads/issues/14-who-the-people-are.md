# Who the people are

Type: grilling
Status: resolved

## Question

Are the six people scans of real persons or invented ones, and from which source?

"Free realistic people" found three usable sources: scans of real people (the most realistic, but recognisable persons shown bleeding, with an unclear licence situation), Microsoft Rocketbox avatars and MakeHuman people (invented, safe, but clearly computer-made up close). Decide which source the six people of Scenario 1 come from, whether sources may be mixed, how near the camera may get to a person given that choice, and whether the owner writes to the scans' publisher before relying on them.

From "The place and the light": the scene is red-brown brick and dark asphalt in summer sun, so the people need light summer clothes in colours that stand out from red, brown and dark.

From "How Harm looks": all six people are adults, and each will be shown bleeding in an 18+ game.

## Answer

Resolved 2026-12-27 with the owner, by grilling. Before asking, the agent looked at the preview pictures of the six skinned Renderpeople scans and of all 40 Rocketbox adults, and showed both sets to the owner side by side.

**The source**

- **Invented people only.** No scan of a real person is used, for any of the six. Rejected: scans (recognisable real persons shown bleeding in an 18+ game, the publisher's own terms forbid "offensive" contexts, the licence does not cover the persons' rights, and only six are skinned, three of them in office clothes) and a mix (every person can be struck, Bystanders included, so the problems of scans stay whole, and two looks side by side clash).
- **Microsoft Rocketbox, with MakeHuman in reserve.** The six come from the 40 adults in Rocketbox's `Adults` folder (MIT). MakeHuman / MPFB makes a person to order only if a needed figure is missing. Rejected: MakeHuman for everyone (simpler clothes and hair, never seen rendered, animations to adapt).
- **Nobody writes to the scans' publisher:** the question no longer arises.

**The starting cast** (Rocketbox folder names; clothes as seen in the small previews)

| Person in Scenario 1 | Avatar | Seen in the preview |
|---|---|---|
| Pedestrian on the crossing (Endangered) | `Female_Adult_17` | green T-shirt, light jeans |
| Person seated at the table (Endangered) | `Male_Adult_08` | light blue shirt, dark trousers |
| Waiting at the kerb | `Female_Adult_03` | purple top, black trousers |
| Cyclist | `Male_Adult_01` | striped polo shirt, beige shorts |
| Standing next to the van | `Male_Adult_14` | older man, grey shirt, beige trousers |
| Walking along the far pavement | `Female_Adult_01` | pink shirt, jeans |

Three women and three men of different ages, all adults, in summer clothes that stand out from red-brown brick and dark asphalt. The owner accepted this as a starting point and may change any of them on seeing them in "A realistic person struck".

**Improving them**

- **Textures may be improved with AI tools run locally,** as a trial judged in the prototype. MIT sets no limit on modification. "What local AI can add" names free disk as the first blocker.

**The camera, given this choice**

- **3 m to start, the common limit set in "How Harm looks".**
- **If the people look false from there, the people are improved first** (AI retouch of the textures, then MakeHuman), and the camera stays. The agent recommended moving the camera away first; the owner chose otherwise.
- **If they still look false, work stops and the owner decides then.** No last resort is agreed in advance; moving the camera away and reopening the scans were both declined as automatic fallbacks.

**What the choice means** (the agent's own notes, not put to the owner)

- Rocketbox ships the motions Scenario 1 needs under the same licence: walking, sitting at a table, waiting. Nothing has to be retargeted from another skeleton. The cyclist's posture is set by script. This feeds the "People in motion" patch of fog.
- The MIT notice must travel with the files: one more line for the credits decided in "Where the game is published". No person needs a CC BY credit.
- Budget: Rocketbox's most detailed version is 10 thousand triangles with two 2048 textures per person, within the six-people budget of "What a recent phone can afford" once the textures are shrunk and compressed.
- Rocketbox also has `Children` and `Professions` folders; the first stays unused ("How Harm looks": adults only).

**Not verified**

- Nothing was downloaded beyond preview pictures. Whether Rocketbox's FBX files (made in 3ds Max) import cleanly into Blender run by script, and how they look in the game's light, is unknown until "A realistic person struck".
- The cast was picked from previews 640 pixels wide; faces, hair and the back of each avatar were not inspected.

No glossary term and no ADR changed.
