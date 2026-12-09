import type { Attribute } from "#src/models/character/Attribute";
import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { describe } from "vitest";

// The attribute, amount and seconds of each buff in a kit's effects
export const readBuffTuples = (effects: KitEffectState["effects"]) =>
  effects.flatMap((effect): [Attribute, number, number][] =>
    effect.kind === KitEffectKind.Buff ? [[effect.attribute, effect.amount, effect.secondsRemaining]] : [],
  );

describe.todo("readBuffTuples");
