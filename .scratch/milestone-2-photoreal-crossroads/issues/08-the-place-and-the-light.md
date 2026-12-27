# The place and the light

Type: grilling
Status: resolved
Blocked by: 01

## Question

Where and when is the crossroads?

Decide the kind of place (country, kind of town, age and state of the buildings), the season, the weather, the time of day and the mood, within what the free assets found in "Free assets for the crossroads" can deliver. Collect a few reference pictures the owner agrees on. Note what the choice means for the Clues and for how easy the people are to see from the Opening View.

## Answer

Resolved 2026-12-27 with the owner, by grilling. Before asking, the agent looked at the free assets by eye: the only two CC0 building kits (Poly Haven) are both red-brown brick, which is what makes a brick town the cheap, likely-to-look-real choice.

**The place**

- **A brick town in northern continental Europe, in no particular country.** Traffic drives on the right. Signs, shop names and number plates are invented; no real names. Rejected: an Italian plaster town (no free ready-made building; more work and more risk of looking false) and a modern outskirts (bare, the café table out of place).
- **Buildings from both free kits:** apartment blocks on three corners (`modular_urban_apartments_facade`), an old brick warehouse on the fourth (`modular_factory_facade`). No other building source for now.
- **Lived-in and a little worn:** patched asphalt, stains, weathered walls, but an ordinary inhabited place. Not spotless, not derelict.

**The light**

- **Late spring or summer, mid-morning sun, blue sky with white clouds.** Rejected: golden hour (long shadows, people hard to see), night and rain (wet reflections and many lights are beyond phones with our renderer).
- **The sun stands behind the Opening View, a little to one side,** so people and the truck are lit from the front and shadows fall across the road.
- **Mood: an ordinary, quiet morning.** Nothing in the picture is ominous; the danger is read only from the Clues.
- **Fallback: a bright overcast sky, same place,** if real shadows under the moving truck, car and people prove too heavy on a phone. The owner accepted this in advance, so the prototype need not stop to ask.

**Reference pictures the owner agreed on** (Poly Haven, CC0; each can also supply the sky light of the scene)

- Sun: [Zawiszy Czarnego](https://polyhaven.com/a/zawiszy_czarnego), a dark brick block under sun and white clouds, with summer green.
- Fallback: [Urban Street 03](https://polyhaven.com/a/urban_street_03), brick houses under a light grey sky.
- Buildings: [Modular Urban Apartments Facade](https://polyhaven.com/a/modular_urban_apartments_facade) and [Modular Factory Facade](https://polyhaven.com/a/modular_factory_facade).

Other skies shown and not chosen: `urban_street_04` (full sun), `german_town_street` (veiled sun), `crosswalk` (hard sun, clear sky).

**What the choice means** (the agent's notes; the ones on people and on Harm were read out to the owner and accepted, the rest are the agent's own)

- *Seeing the people from the Opening View.* Brick and asphalt are red, brown and dark, so people's clothes should stay away from those colours. The corner with the café table must stay in sunlight, not in a building's shadow; the sun's side is picked with that in mind.
- *Harm.* Blood reads poorly against red brick and well on pavement and asphalt. Passed to "How Harm looks".
- *Clues.* The place offers wear on the road (marks, stains on the slope), the warehouse and the roadworks as reasons for a heavy truck, and shadows falling across the road. Which Clues are used is still the "Finer Clues" patch of fog.
- *Light split.* A sunny scene makes the split named in "Baked light by script" a live choice; the overcast fallback would mean everything baked.
- *Vehicles.* Right-hand traffic, continental European types, no real names: this frames "The vehicles".

**Left open**

- Whether the reference sky's sun sits at mid-morning height was not checked; the sun's height and side are set in the bake script and judged in "A first look at the crossroads".
- Trees, road signs and traffic lights: wanted for a believable street, but leaves are heavy on phones and no free sign or signal model was searched for yet. Added to the map's fog.
- The slope is steep for such a town (11 m over 60 m in the greybox). This was not raised with the owner; the layout may still change in milestone 1's tuning.

No glossary term and no ADR changed.
