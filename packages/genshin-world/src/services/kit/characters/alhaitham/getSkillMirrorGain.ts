import type { KitEffect } from "#src/models/kit/KitEffect";

import { getMirrorCount } from "#src/services/kit/characters/alhaitham/getMirrorCount";

// The Mirrors a skill makes as it lands: two when the character holds none, and one otherwise
export const getSkillMirrorGain = (effects: readonly KitEffect[], characterId: number): number =>
  getMirrorCount(effects, characterId) === 0 ? 2 : 1;
