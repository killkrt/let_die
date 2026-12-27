import type { Posture } from "../people/postures";
import type { Pose } from "../physics/pose";
import type { Shape, Vector } from "../physics/shapes";
import type { GroundVector } from "./aims";

/** What a thing is made of. The Scenario names it; whoever draws the Scenario decides how it looks. */
export type Material =
	| "asphalt"
	| "pavement"
	| "grass"
	| "road paint"
	| "truck"
	| "car"
	| "van"
	| "barrier"
	| "bin"
	| "bicycle"
	| "furniture"
	| "wall"
	| "rubber"
	| "glass"
	| "person";

/** One shape of a body, placed relative to the body. */
export interface BodyPart {
	readonly shape: Shape;
	readonly material: Material;
	readonly pose: Pose;
}

/** A wheel that no engine turns, on an axle along the object's x. */
export interface Wheel {
	readonly centre: Vector;
	readonly radius: number;
	readonly halfWidth: number;
}

/** A rigid thing in the Scenario, made of one or more shapes. */
export interface SceneObject {
	readonly id: string;
	readonly parts: readonly BodyPart[];
	readonly pose: Pose;
	/** Without it the object never moves, like the ground. With it the object stays put until something hits it. */
	readonly movable?: { readonly mass: number; readonly rolling?: Rolling };
}

/** Makes an object a vehicle already on the move: it stands on its wheels and goes along its +z. */
export interface Rolling {
	readonly wheels: readonly Wheel[];
	readonly speed: number;
	/** How quickly it slows down by itself on its wheels, in metres per second squared. Without it, it coasts for ever. */
	readonly resistance?: number;
	/** When it brakes until it stands still, in seconds of game time. Without it, it never brakes. */
	readonly brakesAt?: number;
	/** How far its front wheels turn, in radians. Without it, it only goes straight. */
	readonly steering?: number;
}

interface ActionOn {
	/** The ids of the objects that offer it. Touching any of them is enough, and it moves them all. */
	readonly objects: readonly string[];
}

/** Turns vehicles that can steer until they head in the direction aimed at. */
export interface Swerve extends ActionOn {
	readonly kind: "swerve";
}

/** Shoves objects along level ground so that they slide to a stop at the position aimed at, unless something is in the way. */
export interface Push extends ActionOn {
	readonly kind: "push";
	/** Where the object can be aimed at, on the grid of positions. */
	readonly area: { readonly min: GroundVector; readonly max: GroundVector };
}

/** Sends objects rolling in the direction aimed at. */
export interface Roll extends ActionOn {
	readonly kind: "roll";
	/** In metres per second. */
	readonly speed: number;
}

/** Something the player can do once per Attempt. */
export type Action = Swerve | Push | Roll;

export interface Person {
	readonly id: string;
	/** A rule of the game, never shown: Endangered and Bystanders must look alike. */
	readonly role: "Endangered" | "Bystander";
	readonly posture: Posture;
	/** The point on the ground below the person, who faces the pose's +z. */
	readonly pose: Pose;
	/** Straight ahead, then they stop. Without it the person stays where they are. */
	readonly walk?: { readonly speed: number; readonly distance: number };
}

/** Paint on a surface: a flat rectangle in the pose's x and z. It is only drawn and is not a body. */
export interface Marking {
	readonly material: Material;
	readonly size: readonly [x: number, z: number];
	readonly pose: Pose;
}

/** Where the camera is as it orbits: angles in degrees, distance in metres. */
export interface OrbitView {
	/** Around the vertical: 0 looks towards -z, 90 looks towards -x. */
	readonly azimuth: number;
	/** Above the horizon. */
	readonly elevation: number;
	readonly distance: number;
}

export interface Range {
	readonly min: number;
	readonly max: number;
}

export interface CameraSettings {
	/** The point the camera orbits around and looks at, until zooming in moves it. */
	readonly target: Vector;
	readonly openingView: OrbitView;
	readonly limits: {
		readonly elevation: Range;
		readonly distance: Range;
		/** The corners of the box that zooming in can move the target within. Zooming out brings it back. */
		readonly targetArea: { readonly min: Vector; readonly max: Vector };
		/** The least distance, in metres, between the camera and any object or the ground. */
		readonly objectClearance: number;
		/** The least distance, in metres, between the camera and any person. */
		readonly personClearance: number;
	};
}

/** Every number meant to be changed by playtesting. Later rules add theirs here. */
export interface Tuning {
	/** Speed of time during Rush, relative to real speed. */
	readonly rushRate: number;
	/** Speed of time during Drift, as a fraction of `rushRate`. */
	readonly driftFractionOfRush: number;
	/** Speed of time after Release, relative to real speed. */
	readonly releasedRate: number;
	/** How far a pointer must move to count as a Gesture, in CSS pixels. Less is a tremble. */
	readonly gestureThreshold: number;
	/** How long a Gesture lasts after the last movement, in real seconds, so that a slow drag does not flicker into Drift. */
	readonly gestureGrace: number;
	/** How long the Gesture of a tap lasts, in real seconds. */
	readonly tapPulse: number;
	/** The impact from which a person is thrown as a body, as the change of speed it gives them, in metres per second. */
	readonly strikeThreshold: number;
	/** The impact from which a person is Injured, measured in the same way. */
	readonly injuredThreshold: number;
	/** The impact from which a person is Dead, measured in the same way. */
	readonly deadThreshold: number;
	/** The cap on the length of an Attempt, in seconds of game time, should something never come to rest. */
	readonly longestAttempt: number;
	/** What lowers the Rating of a won Attempt, and by how much each time. Whole numbers. */
	readonly ratingCosts: {
		/** For each Injured person, Endangered or not. */
		readonly injured: number;
		readonly deadBystander: number;
		/** For each Action beyond the first. */
		readonly extraAction: number;
	};
}

/** One self-contained level, described as data only. Metres, seconds and kilograms; y is up. */
export interface Scenario {
	readonly objects: readonly SceneObject[];
	readonly people: readonly Person[];
	/** No object offers more than one. */
	readonly actions: readonly Action[];
	readonly markings: readonly Marking[];
	readonly camera: CameraSettings;
	readonly tuning: Tuning;
}
