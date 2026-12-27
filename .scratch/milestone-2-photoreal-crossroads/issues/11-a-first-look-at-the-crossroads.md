# A first look at the crossroads

Type: prototype
Status: open
Blocked by: 07, 08, 15

## Question

Does one corner of the crossroads, built the intended way, look real enough on the owner's phone?

Build a throwaway slice: one corner of the scene from free assets, with baked light, one object that physics moves and one vehicle, assembled by script as "Baked light by script" found possible, within the budgets of "What a recent phone can afford", in the place chosen in "The place and the light". Show both light splits named in "Baked light by script" (sun real-time with the rest baked; everything baked). The owner judges it on a phone. The answer records whether the bar is reachable, what looked false, and which patches of the map's fog it clears (wreckage, image treatment, shapes from models).

From "The place and the light": the target is mid-morning sun from behind the Opening View; if neither light split carries real shadows on the phone, also show the agreed fallback (bright overcast, everything baked). The owner judges the sun's height and side here, and whether trees, signs and signals are missed.

From "What the owner's phones support": the owner's phone is an iPhone 17, which accepts the compressed high-range lightmap format (KTX2 UASTC HDR, shown as ASTC HDR) and textures far larger than needed. Android is no longer a target. Still to measure here: texture memory that survives and frame rate.

From "The vehicles": use the truck as the vehicle, since it is the one that must convince: marks removed, dark glass, body shortened, reduced in triangles. Check on the files that its wheels are separate and what its real size is. If it looks false, improve it first, then show the owner. Downloading it needs the owner's free Sketchfab account.

From "Where the game is published": originals stay on the owner's Mac outside git, with a note of each source link and licence; only reduced files may be committed, and a branch holding CC BY or MIT files carries their credits before it is pushed.
