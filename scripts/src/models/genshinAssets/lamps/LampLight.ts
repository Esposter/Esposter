import type { ObjectPointer } from "#src/models/genshinAssets/shared/ObjectPointer";

// A light as the game's record sets it: its angles in degrees across the whole of its cone where it has one, its colour
// As shown and the strength its light is multiplied by, the picture its light is thrown through, and the table it fades
// By over its range, where it has one of its own. `shadow` is how it casts one, where the game bakes it one: how near a
// Thing must stand to be passed over, in metres, and the share of its light a shadow stops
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
  shadow?: { near: number; strength: number } | undefined;
  shine: number;
  softness: number;
  wrap: number;
}
