import type { KitBuff } from "#src/models/kit/KitBuff";
import type { KitEffect } from "#src/models/kit/KitEffect";

import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { describe } from "vitest";

// The buffs among a kit's effects
export const getBuffs = (effects: readonly KitEffect[]): KitBuff[] =>
  effects.filter((effect): effect is KitBuff => effect.kind === KitEffectKind.Buff);

describe.todo("getBuffs");
