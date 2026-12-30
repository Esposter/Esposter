import type { LampLight } from "#src/models/genshinAssets/lamps/LampLight";

import { SERIALIZED_WORD_BYTES } from "#src/services/genshinAssets/shared/constants";
import { readObjectPointer } from "#src/services/genshinAssets/shared/readObjectPointer";
import { readSerializedGameObject } from "#src/services/genshinAssets/shared/readSerializedGameObject";

// Where a light's record holds each field, past the pointer to its game object
const LightOffset = {
  Enabled: 12,
  Kind: 16,
  Color: 20,
  Intensity: 36,
  Softness: 40,
  Range: 44,
  Angle: 48,
  InnerAngle: 52,
  Shadow: 64,
  ShadowStrength: 76,
  ShadowNear: 88,
  Cookie: 132,
  Shine: 220,
  Falloff: 252,
  Wrap: 304,
} as const;
const SPOT_KIND = 0;
// A light's own fields from its raw export, whose layout is the game's own and no type data names
export const parseLampLight = (bytes: Buffer): LampLight => {
  const readFloat = (offset: number): number => bytes.readFloatLE(offset);
  return {
    angle: readFloat(LightOffset.Angle),
    color: [
      readFloat(LightOffset.Color),
      readFloat(LightOffset.Color + SERIALIZED_WORD_BYTES),
      readFloat(LightOffset.Color + SERIALIZED_WORD_BYTES * 2),
    ],
    cookie: readObjectPointer(bytes, LightOffset.Cookie),
    falloff: readObjectPointer(bytes, LightOffset.Falloff),
    gameObjectId: readSerializedGameObject(bytes, "light").pathId,
    innerAngle: readFloat(LightOffset.InnerAngle),
    intensity: readFloat(LightOffset.Intensity),
    isEnabled: bytes.readInt32LE(LightOffset.Enabled) !== 0,
    isSpot: bytes.readInt32LE(LightOffset.Kind) === SPOT_KIND,
    range: readFloat(LightOffset.Range),
    ...(bytes.readInt32LE(LightOffset.Shadow) !== 0 && {
      shadow: { near: readFloat(LightOffset.ShadowNear), strength: readFloat(LightOffset.ShadowStrength) },
    }),
    shine: readFloat(LightOffset.Shine),
    softness: readFloat(LightOffset.Softness),
    wrap: readFloat(LightOffset.Wrap),
  };
};
