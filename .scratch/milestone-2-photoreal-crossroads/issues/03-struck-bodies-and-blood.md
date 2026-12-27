# Struck bodies and blood

Type: research
Status: resolved

## Question

How does a realistic person get thrown by the physics, and how are blood and wounds shown, in three.js on WebGL 2?

- Today a struck person becomes a Jolt ragdoll made of simple shapes (`src/people/ragdoll.ts`). How is a realistic skinned person driven by such a ragdoll: mapping physics bodies to bones, switching from an animation to the ragdoll at the step of impact, keeping the pose smooth in Drift and Rush. The physics must stay deterministic (ADR 0001); the drawing must never feed back into it.
- Known causes of struck bodies looking false (limp limbs, stretched joints, clothes and hair) and the usual remedies.
- Ways to show blood and wounds on WebGL 2 on a phone: marks on the body, marks on the ground and on objects, swapping to an injured version of the person. What each costs to produce and to draw.
- Whether the Replay (which plays back recorded poses, scrubbed both ways) limits any of these techniques.

## Answer

Resolved 2026-12-27 by a research agent. Full findings, with a source on every claim: branch `research/struck-bodies-and-blood` (commit `39ca735`), file `docs/research/struck-bodies-and-blood.md`. Read it with `git show research/struck-bodies-and-blood:docs/research/struck-bodies-and-blood.md`. The facts about Jolt and three.js were read in their sources; the overall design below is derived from them, since no source shows a three.js skinned person driven by a Jolt ragdoll.

- **Keep today's structure.** The simple Jolt ragdoll (11 bodies) keeps deciding everything; the realistic person is a skinned model whose bones are set each frame from the bodies' poses. Drawing only reads from the physics, so determinism (ADR 0001) is untouched.
- **Nothing is missing in our Jolt build for this.** The one helper it lacks (`SkeletonMapper`) is not needed: mapping bodies to bones is drawing work, written on our side.
- **Animation must never feed the physics.** three.js blends animations with platform-dependent math. A walk that moves physics bodies has to be baked into a per-step table of poses, or sampled inside Jolt.
- **The hand-over at the strike already carries each limb's speed into the ragdoll**, and the existing smoothing between steps carries over to bones in Drift and Rush.
- **Why struck bodies look false, and the usual remedies:** limp limbs (joint friction, motors), stretched joints (draw with fixed bone lengths), wrong bends (joint limits, hinges at knees and elbows), twisting skin (twist bones, tight twist limits), stiff clothes and hair (choice of models).
- **Blood on the body:** the best fit is the method Valve used in Left 4 Dead 2: a wound is a small volume defined on the body at rest and drawn by the shader, with no extra geometry and no per-person texture. three.js offers the hook it needs. Alternatives (painted masks, decal meshes, authored wound models, an injured texture) are compared in the findings.
- **Blood on the ground and on objects:** flat textured patches, drawn together in one batch; patches on moving objects follow them.
- **The Replay sets one rule:** everything drawn must be computable from recorded data at any step. Recorded poses are not enough for blood: the Attempt must also record a short list of strike events (step, body part, point, strength). Effects that only exist frame by frame (particles, visual-only cloth or hair) are out.

Things that change the physics, and therefore the tuning and the reference result: motors in the joints, extra ragdoll parts (hands, feet, a second spine body), and fitting shapes and joints to the models.

No cost figures for phones were found for any blood method. Only a prototype settles: whether a free model on our ragdoll looks right when struck in Drift, whether 11 parts are enough, whether friction alone avoids the limp look, whether the switch at the strike is invisible, how many wounds per person a phone carries, and whether a blood layer alone is enough or open wounds are wanted.
