import type { Character } from "#src/models/character/Character";

import { TALENT_START_LEVELS } from "#src/services/character/constants";
import { describe } from "vitest";

// A character of id one at level one in its first phase, with every talent and its weapon at the first level, and the
// Fields given over it
export const createTestCharacter = (overrides: Partial<Character> = {}): Character => ({
  artifacts: [],
  ascension: 0,
  constellationCount: 0,
  friendshipExp: 0,
  id: 1,
  level: 1,
  stellaFortunaCount: 0,
  talentLevels: { ...TALENT_START_LEVELS },
  weapon: { ascension: 0, experience: 0, id: 1, level: 1, refinement: 1 },
  ...overrides,
});

describe.todo("createTestCharacter");
