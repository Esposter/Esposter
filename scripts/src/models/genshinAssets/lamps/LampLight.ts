import type { ObjectPointer } from "#src/models/genshinAssets/shared/ObjectPointer";

// A light as the game's record sets it: its angles in degrees across the whole of its cone where it has one, its colour
// As shown and the strength its light is multiplied by, the picture its light is thrown through, and the
// Table it fades by over its range, where it has one of its own
export interface LampLight {
  angle: number;
  color: [red: number, green: number, blue: number];
  cookie: ObjectPointer;
  falloff: ObjectPointer;
  gameObjectId: string;
  innerAngle: number;
  intensity: number;
  isEnabled: boolean;
  isSpot: boolean;
  range: number;
  shine: number;
  softness: number;
  wrap: number;
}
