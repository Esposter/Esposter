import type { GcgSkill } from "#src/models/gcg/GcgSkill";

import { GcgSkillKind } from "#src/models/gcg/GcgSkillKind";
import { describe } from "vitest";

// An elemental skill of the id and effect given, with no cost and one energy gained
export const createHyouka = (id: number, effect: string): GcgSkill => ({
  costs: [],
  effect,
  energyGain: 1,
  id,
  kind: GcgSkillKind.ElementalSkill,
});

describe.todo("createHyouka");
