# How Harm looks

Type: grilling
Status: resolved
Blocked by: 02, 03

## Question

What exactly does the player see on an Injured and on a Dead person?

The owner wants blood and wounds. Decide, knowing what "Free realistic people" and "Struck bodies and blood" found: what marks an Injured person and what a Dead one, when the marks appear, whether they show in the Replay, how far the camera may get to a struck person, whether the colour per Harm level of milestone 1 survives, and what the choice means for who may play the game and where it may be published.

From "The place and the light": the walls are red-brown brick, against which blood reads poorly; it reads well on pavement and asphalt. The light is mid-morning sun, with bright overcast as fallback.

## Answer

Resolved 2026-12-27 with the owner, by grilling.

**What the player sees**

- **Blood, no open wounds, no dismemberment.** The body stays whole. Rejected: open wounds (each needs a model made by hand per person, which no free source offers, and it sits closer to what GitHub forbids) and light marks only (against the owner's steer that Harm is shown plainly).
- **A ladder the player can read from the orbit camera:**
  - *Struck and fallen, still Unharmed:* dirt on the clothes where the person met the ground. No blood.
  - *Injured:* blood on body and clothes where the person was struck, patches on the ground and on the vehicle or object that struck.
  - *Dead:* the same, more of it, plus a pool that spreads under the body once it lies still.
  - So blood means at least Injured, and a pool means Dead.
- **Blood spray in the air at the strike is not decided.** It is tried in "A realistic person struck" and the owner judges it by eye.

**When**

- **At the strike, as it happens,** visible in Drift and Rush, and growing in the seconds after. Rejected: showing blood only when the Attempt ends (struck bodies staying clean through all the slow motion look false).
- **The Replay shows exactly the same,** appearing and disappearing at the right step when scrubbed either way. Every Attempt starts clean.

**Colour per Harm level**

- **Gone from the bodies.** People are never tinted. The three colours of milestone 1 stay only in the outcome icons at the end of the Attempt. Rejected: a coloured outline at the end, and the full tint. Accepted cost: when a body is hidden, matching an icon to a person is harder.

**Camera**

- **One limit for everyone,** struck or not, in the Attempt and in the Replay: 3 m to start with (today's value), refined on the prototype. Rejected: getting closer in the Replay, and keeping further from the struck.

**Who the people are, who may play, where it is published**

- **All six people are adults.**
- **The game is for adults (18+).** Realistic violence on defenceless people is what the European age labels put at 18.
- **A warning before play, made of symbols only** (for example "18+" and a drop of blood, tapped to enter). The words live in the repository's page, not in the game.
- Whether this changes where the game is hosted is for "Where the game is published"; the facts found here are below.

**Facts gathered for this ticket** (read on 2026-12-27 by a fetch agent; re-read the page before relying on a wording)

- GitHub does not allow content that "gratuitously depicts or glorifies violence, including violent images". Its dedicated page says violent content may not be posted "indiscriminately", names "creative works" among the acceptable reasons, says "a clear warning or disclaimer can help", and that GitHub "may decide to limit the visibility of such content to those who choose to opt in". Games are not named. ([Acceptable Use Policies](https://docs.github.com/en/site-policy/acceptable-use-policies/github-acceptable-use-policies), [Threats of violence and gratuitously violent content](https://docs.github.com/en/site-policy/acceptable-use-policies/github-threats-of-violence-and-gratuitously-violent-content))
- GitHub Pages is subject to the same terms, "including the restrictions on ... violent or threatening content". ([GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits))
- PEGI: 16 when violence "reaches a stage that looks the same as would be expected in real life"; 18 for "gross violence, apparently motiveless killing, or violence towards defenceless characters". ([What do the labels mean](https://pegi.info/what-do-the-labels-mean))
- Whether any rating is legally required for a free game played in a browser: not found.

**What the choice means** (the agent's own notes; not put to the owner unless said)

- The Attempt must record strike events, as "Struck bodies and blood" found; the pool additionally needs the step at which a Dead person came to rest. All of it is computed from recorded data, so the Replay rule holds.
- Dirt on a fallen person was not researched. It is probably the same technique as the blood marks with another image, keyed to contacts with the ground; the prototype shows whether it reads as dirt and not as blood.
- A pool under a body that ends beneath a vehicle is hard to see. This was named to the owner as the drawback of the option chosen.
- Against the red-brown brick of "The place and the light" blood reads poorly, so the ground patches and the pool carry most of the message.
- What keeps the game on the "creative work" side of GitHub's rule: Harm is always a cost (it lowers the Rating, it never rewards), the camera cannot linger close, bodies stay whole, there are no children, and a warning comes first.
- No figure exists for what blood costs on a phone; only the prototype settles it.

**Glossary.** The entry for Harm now says that Harm can only worsen during an Attempt and that what counts is where it stands at the end. No ADR.
