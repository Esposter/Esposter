import type { KitField } from "#src/models/kit/KitField";
import type { GroundPoint } from "genshin-engine";
import type { Except, SetOptional } from "type-fest";

import { UNBOUNDED_FIELD_RADIUS } from "#src/services/kit/constants";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// A field a character casts at a point, ticking on its schedule for its seconds, over the whole world unless it is
// Given A radius. It copies the point, so its centre is its own and a following field moves only itself
export const createKitField = (
  characterId: number,
  { x, z }: GroundPoint,
  {
    radius = UNBOUNDED_FIELD_RADIUS,
    ...fields
  }: SetOptional<Except<KitField, "centre" | "characterId" | "kind" | "tickIndex">, "radius">,
): KitField => ({ centre: { x, z }, characterId, kind: KitEffectKind.Field, radius, tickIndex: 0, ...fields });
