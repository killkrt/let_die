import { MANNEQUIN_PARTS } from "../people/mannequin-parts";
import { POSTURES } from "../people/postures";
import { placeIn, type Pose, UNROTATED } from "../physics/pose";
import type { BodyPart, Person, Scenario } from "./scenario";

export type Phase = "Stillness";

/** Something in the Scenario that has a pose of its own. A person is several bodies, one per mannequin part. */
export interface Body {
	readonly id: string;
	readonly parts: readonly BodyPart[];
	/** The person this body belongs to, if any. */
	readonly person?: string;
}

/** One play-through of a Scenario. Holds the rules of the game and knows nothing about graphics or input devices. */
export interface Attempt {
	readonly phase: Phase;
	/** The same bodies in the same order for the whole Attempt. */
	readonly bodies: readonly Body[];
	/** Where each body is now, in the order of `bodies`. */
	poses(): readonly Pose[];
	/** Lets real time pass. */
	advance(realSeconds: number): void;
}

export function createAttempt(scenario: Scenario): Attempt {
	const placed = [
		...scenario.objects.map(({ id, parts, pose }) => ({ body: { id, parts }, pose })),
		...scenario.people.flatMap(placeMannequin),
	];
	const bodies = placed.map(({ body }) => body);
	const poses = placed.map(({ pose }) => pose);

	return {
		phase: "Stillness",
		bodies,
		poses: () => poses,
		advance(_realSeconds) {
			// Time does not flow at all in Stillness.
		},
	};
}

function placeMannequin(person: Person): { body: Body; pose: Pose }[] {
	const posture = POSTURES[person.posture];
	return MANNEQUIN_PARTS.map(({ name, shape }) => ({
		body: {
			id: `${person.id}: ${name}`,
			parts: [{ shape, material: "person", pose: { position: [0, 0, 0], rotation: UNROTATED } }],
			person: person.id,
		},
		pose: placeIn(person.pose, posture[name]),
	}));
}
