import type { Action, BodyPart, Marking, Material, Person, SceneObject, Scenario, Wheel } from "../attempt/scenario";
import { AXLE, wheelPart } from "../attempt/wheels";
import { placeIn, type Pose, type Rotation, SQRT_HALF, UNROTATED } from "../physics/pose";
import { box, cylinder, type Shape, type Vector } from "../physics/shapes";

/*
 * Scenario 1: the crossroads. The truck's street comes down from -z; the cross street runs along x.
 * Beyond the junction the truck's street continues shifted towards +x, so a truck that cannot turn
 * runs straight onto the far corner.
 *
 *                 | truck |
 *                 | slope |
 *      bins       |=======|  crossing
 *   ---van--------+       +--------------
 *           cyclist                 car
 *   --------------+--+       +-----------
 *              table |       |
 *          ==wall====|       |
 *
 * Poses feed the simulation: use only literals, + - * / and Math.sqrt.
 */

const KERB = 0.12;

const at = (x: number, y: number, z: number, rotation: Rotation = UNROTATED): Pose => ({ position: [x, y, z], rotation });

const FACING_PLUS_X: Rotation = [0, SQRT_HALF, 0, SQRT_HALF];
const FACING_MINUS_X: Rotation = [0, -SQRT_HALF, 0, SQRT_HALF];
/** 15 degrees, which brings the end towards +x nearer to the truck. */
const SLIGHTLY_TURNED: Rotation = [0, 0.13, 0, Math.sqrt(1 - 0.13 * 0.13)];

// The slope climbs 11 m over 60 m of ground, which makes exactly 61 m of street.
const SLOPE_FOOT_Z = -16;
const SLOPE_LENGTH = 61;
const SLOPE_SIN = 11 / 61;
const SLOPE_COS = 60 / 61;
/** Tilts +z downhill. */
const DOWNHILL: Rotation = [Math.sqrt((1 - SLOPE_COS) / 2), 0, 0, Math.sqrt((1 + SLOPE_COS) / 2)];

/** A pose on the slope, `along` metres of street up from its foot and `above` metres off its surface. */
function onSlope(x: number, along: number, above = 0): Pose {
	return at(
		x,
		along * SLOPE_SIN + above * SLOPE_COS,
		SLOPE_FOOT_Z - along * SLOPE_COS + above * SLOPE_SIN,
		DOWNHILL,
	);
}

const part = (material: Material, shape: Shape, position: Vector, rotation: Rotation = UNROTATED): BodyPart => ({
	material,
	shape,
	pose: { position, rotation },
});

/** Pairs of wheels standing on the ground, `apart` metres either side of the middle, one pair at each z. */
const wheels = (radius: number, halfWidth: number, apart: number, axles: readonly number[]): Wheel[] =>
	axles.flatMap((z) => [-apart, apart].map((x): Wheel => ({ centre: [x, radius, z], radius, halfWidth })));

/** Wheels that do not turn, for things that stand still. */
const lockedWheels = (...sizes: Parameters<typeof wheels>): BodyPart[] =>
	wheels(...sizes).map(wheelPart);

/** A solid block given by its corners, for the ground. */
function block(id: string, material: Material, min: Vector, max: Vector): SceneObject {
	const half: Vector = [(max[0] - min[0]) / 2, (max[1] - min[1]) / 2, (max[2] - min[2]) / 2];
	return {
		id,
		parts: [part(material, box(...half), [0, 0, 0])],
		pose: at(min[0] + half[0], min[1] + half[1], min[2] + half[2]),
	};
}

/** A strip of the slope between two x, solid all the way down to the ground. */
function slopeStrip(id: string, material: Material, minX: number, maxX: number, top: number): SceneObject {
	const halfDepth = 8;
	return {
		id,
		parts: [part(material, box((maxX - minX) / 2, halfDepth, SLOPE_LENGTH / 2), [0, 0, 0])],
		pose: onSlope((minX + maxX) / 2, SLOPE_LENGTH / 2, top - halfDepth),
	};
}

const surroundings: SceneObject[] = [
	block("street", "asphalt", [-60, -2, -110], [60, 0, 60]),
	block("north-west corner", "pavement", [-60, -1, -110], [-4, KERB, -5]),
	block("north-east corner", "pavement", [4, -1, -110], [60, KERB, -5]),
	block("south-west corner", "pavement", [-60, -1, 5], [0, KERB, 60]),
	block("south-east corner", "pavement", [8, -1, 5], [60, KERB, 60]),
	// Low enough to see over from the Opening View, and what stops the truck.
	block("garden wall", "wall", [-8, KERB, 14.7], [0, KERB + 1.2, 15.3]),
	slopeStrip("slope", "asphalt", -4, 4, 0),
	slopeStrip("slope west pavement", "pavement", -7, -4, KERB),
	slopeStrip("slope east pavement", "pavement", 4, 7, KERB),
];

const truck: SceneObject = {
	id: "truck",
	parts: [
		part("truck", box(1.05, 0.2, 3.8), [0, 0.8, 0]),
		part("truck", box(1.25, 1.25, 2.8), [0, 2.3, -1.1]),
		part("truck", box(1.2, 1, 0.9), [0, 1.9, 2.95]),
		part("glass", box(1.05, 0.38, 0.03), [0, 2.35, 3.86]),
	],
	pose: onSlope(-2, 50),
	movable: { mass: 9000, rolling: { wheels: wheels(0.5, 0.15, 1.1, [-2.7, -1.5, 2.8]), speed: 9, resistance: 0.9 } },
};

const car: SceneObject = {
	id: "car",
	parts: [
		part("car", box(0.9, 0.32, 2.1), [0, 0.62, 0]),
		part("glass", box(0.76, 0.26, 1.05), [0, 1.2, -0.25]),
		part("car", box(0.78, 0.03, 0.95), [0, 1.48, -0.25]),
	],
	pose: at(30, 0, -1.6, FACING_MINUS_X),
	movable: { mass: 2500, rolling: { wheels: wheels(0.33, 0.12, 0.82, [-1.3, 1.3]), speed: 10, brakesAt: 3.7, steering: 0.6 } },
};

const van: SceneObject = {
	id: "van",
	parts: [
		part("van", box(0.98, 0.85, 1.9), [0, 1.25, -0.6]),
		part("van", box(0.95, 0.45, 0.6), [0, 0.85, 1.9]),
		part("glass", box(0.9, 0.36, 0.25), [0, 1.66, 1.5]),
		...lockedWheels(0.36, 0.12, 0.88, [-1.6, 1.6]),
	],
	pose: at(-14, 0, -3.9, FACING_MINUS_X),
	movable: { mass: 2000 },
};

const CYCLIST = at(-7, 0, 3.6, FACING_PLUS_X);

const bicycle: SceneObject = {
	id: "bicycle",
	parts: [
		...[-0.55, 0.55].map((z) => part("rubber", cylinder(0.015, 0.34), [0, 0.34, z], AXLE)),
		part("bicycle", box(0.015, 0.03, 0.4), [0, 0.8, 0.1]),
		part("bicycle", box(0.015, 0.22, 0.02), [0, 0.58, -0.05]),
		part("bicycle", box(0.015, 0.03, 0.55), [0, 0.36, 0]),
		part("bicycle", box(0.015, 0.33, 0.02), [0, 0.7, 0.5]),
		part("bicycle", box(0.25, 0.015, 0.015), [0, 1.03, 0.5]),
		part("rubber", box(0.07, 0.03, 0.12), [0, 0.87, -0.25]),
	],
	pose: CYCLIST,
	movable: { mass: 12 },
};

const barrier: SceneObject = {
	id: "roadworks barrier",
	parts: [
		part("barrier", box(1.5, 0.15, 0.4), [0, 0.15, 0]),
		part("barrier", box(1.5, 0.4, 0.15), [0, 0.7, 0]),
	],
	// Askew, so that it catches the truck by the corner nearest the open street and swings it that way.
	pose: at(2.2, 0, -13, SLIGHTLY_TURNED),
	movable: { mass: 2500 },
};

const bins = [-7.2, -8, -8.8].map(
	(x, index): SceneObject => ({
		id: `bin ${index + 1}`,
		parts: [
			part("bin", box(0.29, 0.42, 0.34), [0, 0.56, 0]),
			part("bin", box(0.31, 0.03, 0.38), [0, 1.01, 0.02]),
			...lockedWheels(0.12, 0.03, 0.27, [-0.3]),
		],
		pose: at(x, KERB, -6),
		movable: { mass: 15 },
	}),
);

const table: SceneObject = {
	id: "table",
	parts: [
		part("furniture", cylinder(0.02, 0.45), [0, 0.725, 0]),
		part("furniture", cylinder(0.34, 0.04), [0, 0.365, 0]),
		part("furniture", cylinder(0.0125, 0.25), [0, 0.0125, 0]),
	],
	pose: at(-2.25, KERB, 8.5),
	movable: { mass: 20 },
};

const chair = (id: string, pose: Pose): SceneObject => ({
	id,
	parts: [
		part("furniture", box(0.21, 0.225, 0.21), [0, 0.225, 0]),
		part("furniture", box(0.21, 0.25, 0.03), [0, 0.7, -0.18]),
	],
	pose,
	movable: { mass: 5 },
});

const DINER = at(-2.9, KERB, 8.5, FACING_PLUS_X);

const people: Person[] = [
	{
		id: "pedestrian",
		role: "Endangered",
		posture: "standing",
		pose: at(-0.8, 0, -8.5, FACING_MINUS_X),
		// Slow enough to still be in front of the truck when it gets there; ends at the kerb.
		walk: { speed: 0.5, distance: 2.8 },
	},
	{ id: "diner", role: "Endangered", posture: "seated", pose: DINER },
	{ id: "waiting at the kerb", role: "Bystander", posture: "standing", pose: at(-4.8, KERB, -8.5, FACING_PLUS_X) },
	{ id: "cyclist", role: "Bystander", posture: "standing", pose: CYCLIST },
	{ id: "by the van", role: "Bystander", posture: "standing", pose: at(-11.2, KERB, -5.8) },
	{
		id: "walker",
		role: "Bystander",
		posture: "standing",
		pose: at(13, KERB, -6.5, FACING_PLUS_X),
		walk: { speed: 1.3, distance: 42 },
	},
];

const actions: Action[] = [
	{ kind: "swerve", objects: [car.id] },
	// Level road between the crossing and just short of the slope, where the truck still pitches. No further west than the middle of the truck's lane:
	// from there it would shove the pedestrian instead of turning the truck.
	{ kind: "push", objects: [barrier.id], area: { min: [-2, -14.25], max: [2.5, -10.5] } },
	{ kind: "roll", objects: bins.map(({ id }) => id), speed: 5 },
];

const LINE_WIDTH = 0.15;
const DASH = 2;
const DASH_SPACING = 5;

/** The centre line of a street: dashes along the z of `start`, going towards +z. */
function dashes(count: number, start: Pose): Marking[] {
	return Array.from({ length: count }, (_, index) => ({
		material: "road paint",
		size: [LINE_WIDTH, DASH],
		pose: placeIn(start, at(0, 0, index * DASH_SPACING)),
	}));
}

const markings: Marking[] = [
	...[-3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5].map(
		(x): Marking => ({ material: "road paint", size: [0.5, 3], pose: at(x, 0, -8.5) }),
	),
	...dashes(12, onSlope(0, 58)),
	...dashes(11, at(-58, 0, 0, FACING_PLUS_X)),
	...dashes(10, at(11, 0, 0, FACING_PLUS_X)),
	...dashes(11, at(4, 0, 8)),
	// Beyond the pavements.
	{ material: "grass", size: [53, 101], pose: at(-33.5, KERB, -59.5) },
	{ material: "grass", size: [53, 101], pose: at(33.5, KERB, -59.5) },
	{ material: "grass", size: [52, 48], pose: at(-34, KERB, 36) },
	{ material: "grass", size: [48, 51], pose: at(36, KERB, 34.5) },
];

export const crossroads: Scenario = {
	objects: [
		...surroundings,
		truck,
		car,
		van,
		bicycle,
		barrier,
		...bins,
		table,
		chair("diner's chair", DINER),
		chair("empty chair", at(-1.6, KERB, 8.5, FACING_MINUS_X)),
	],
	people,
	actions,
	markings,
	camera: {
		target: [0, 1, -2],
		openingView: { azimuth: -23, elevation: 14, distance: 31 },
		limits: {
			elevation: { min: 6, max: 80 },
			distance: { min: 5, max: 42 },
			// Reaches the truck at the top of the slope.
			targetArea: { min: [-20, 0, -68], max: [20, 12, 14] },
			objectClearance: 0.6,
			personClearance: 3,
		},
	},
	tuning: {
		rushRate: 0.1,
		driftFractionOfRush: 0.5,
		releasedRate: 1,
		gestureThreshold: 3,
		gestureGrace: 0.25,
		tapPulse: 0.3,
		strikeThreshold: 0.5,
		injuredThreshold: 2.5,
		deadThreshold: 10,
		longestAttempt: 20,
		ratingCosts: { injured: 1, deadBystander: 2, extraAction: 1 },
	},
};
