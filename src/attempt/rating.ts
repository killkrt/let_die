import type { Tuning } from "./scenario";

/** The scale of the Rating, in whole steps. */
export const HIGHEST_RATING = 5;
export const LOWEST_RATING = 1;

/** The first Action is free: without any, an Endangered dies. */
const FREE_ACTIONS = 1;

/** What counts for the Rating of a won Attempt. */
export interface RatingTally {
	/** How many people are Injured, Endangered or not. */
	readonly injured: number;
	readonly deadBystanders: number;
	readonly actions: number;
}

export function rate({ injured, deadBystanders, actions }: RatingTally, { ratingCosts }: Tuning): number {
	const lost =
		injured * ratingCosts.injured +
		deadBystanders * ratingCosts.deadBystander +
		Math.max(actions - FREE_ACTIONS, 0) * ratingCosts.extraAction;
	return Math.max(HIGHEST_RATING - lost, LOWEST_RATING);
}
