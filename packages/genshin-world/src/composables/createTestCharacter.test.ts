import type { Character } from "#src/models/character/Character";

import { CombatTalent } from "#src/models/character/CombatTalent";
import { describe } from "vitest";

// A level-one character with the given id, each of its combat talents at one and a level-one weapon of its own
export const createTestCharacter = (id: number): Character => ({
  artifacts: [],
  ascension: 0,
  constellationCount: 0,
  friendshipExp: 0,
  id,
  level: 1,
  stellaFortunaCount: 0,
  talentLevels: { [CombatTalent.ElementalBurst]: 1, [CombatTalent.ElementalSkill]: 1, [CombatTalent.NormalAttack]: 1 },
  weapon: { ascension: 0, experience: 0, id: 1, level: 1, refinement: 1 },
});

describe.todo("createTestCharacter");
