import type { GcgSkill } from "#src/models/gcg/GcgSkill";

import { GcgSkillKind } from "#src/models/gcg/GcgSkillKind";
import { createSkill } from "#src/services/gcg/cards/createSkill.test";
import { describe } from "vitest";

// An elemental skill of the id and effect given, with no cost and one energy gained
export const createHyouka = (id: number, effect: string): GcgSkill => ({
  ...createSkill(id, effect, GcgSkillKind.ElementalSkill),
  energyGain: 1,
});

describe.todo("createHyouka");
