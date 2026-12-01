import type { GcgSkill } from "#src/models/gcg/GcgSkill";

import { GcgSkillKind } from "#src/models/gcg/GcgSkillKind";
import { createSkill } from "#src/services/gcg/cards/createSkill.test";
import { describe } from "vitest";

// A normal attack of the id and effect given, with no cost and one energy gained
export const createKabuki = (id: number, effect: string): GcgSkill => ({
  ...createSkill(id, effect, GcgSkillKind.NormalAttack),
  energyGain: 1,
});

describe.todo("createKabuki");
