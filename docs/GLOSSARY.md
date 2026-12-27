# Des-Troy

A web game where the player inspects a frozen 3D scene, works out who is about to be hit by an imminent catastrophe, and acts on the scene to save them.

## Language

### Scene

**Scenario**:
One self-contained level: a compact scene the player orbits around, holding one Catastrophe, some people and the Actions available there.
_Avoid_: Level, map, stage, world

**Catastrophe**:
The disaster that is about to strike a Scenario. The player can sense it coming but is not told what it is or how it will hit.
_Avoid_: Disaster, accident, event

**Endangered**:
A person in the Scenario who will end up Injured or Dead from the Catastrophe unless the player intervenes. Only a few of the people present are Endangered, and the player must work out which.
_Avoid_: Victim, target, survivor

**Bystander**:
A person in the Scenario who is not threatened by the Catastrophe, though the player's Actions may still Harm them. People never react to what the player does, and no Action applies to a person directly.
_Avoid_: NPC, extra, civilian

**Clue**:
Something visible in the Scenario that hints at the Catastrophe or at who is Endangered. Clues are the only guidance: no text, no markers, and the player never has to name the Endangered.
_Avoid_: Hint, tip, marker

**Harm**:
What the Catastrophe, or the player's own Actions, did to a person: Unharmed, Injured or Dead. Harm can only worsen during an Attempt, and what counts is where it stands at the end.
_Avoid_: Damage, health, status

**Action**:
Something the player can do to an object in the Scenario to change how the Catastrophe plays out (place an obstacle, swerve a car, set something on fire). Each Scenario defines its own few Actions, some of them useless or harmful; the player discovers one by touching its object, aims it by choosing a direction or a position, and can use it once per Attempt.
_Avoid_: Power, ability, move, interaction

**Attempt**:
One play-through of a Scenario, from Stillness to the outcome of the Catastrophe. Every Attempt starts from the same scene and the Catastrophe strikes the same way; only the player's Gestures differ.
_Avoid_: Run, try, life, session

**Replay**:
The playback of a finished Attempt at real speed, shown once the Catastrophe has played out. The player moves the camera and scrubs through time freely; it is the only help given after a lost Attempt.
_Avoid_: Recap, cutscene, playback

**Rating**:
The grade given to a won Attempt. An Attempt is won when no Endangered is Dead; every Injured or Dead person lowers the Rating, and so does every Action used.
_Avoid_: Score, stars, points

### Time

**Gesture**:
Any player input that actually moves something: moving the camera, touching an object or aiming an Action. A finger resting still on the screen is not a Gesture.
_Avoid_: Input, interaction, move

**Stillness**:
The state of a Scenario before the first Gesture: time does not flow at all. Once broken, time never stops again until the Attempt ends.
_Avoid_: Pause, frozen state, intro

**Opening View**:
The single camera view the player has during Stillness; moving away from it is a Gesture and breaks Stillness.
_Avoid_: Start screen, first frame, initial shot

**Drift**:
The slow flow of time once Stillness is broken, while the player is not making a Gesture.
_Avoid_: Idle time, slow motion

**Rush**:
The faster flow of time while the player is making a Gesture. Still much slower than real speed.
_Avoid_: Real time, full speed

**Release**:
The player's decision to stop acting and let the rest of the Attempt play out at real speed until everything comes to rest. No Action is possible after it.
_Avoid_: Skip, fast-forward, play
