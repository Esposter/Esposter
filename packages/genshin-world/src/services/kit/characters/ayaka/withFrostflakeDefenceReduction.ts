import type { KitHit } from "#src/models/kit/KitHit";

import { getFrostflakeDefenceReduction } from "#src/services/kit/characters/ayaka/getFrostflakeDefenceReduction";

export const withFrostflakeDefenceReduction = (hits: KitHit[]): KitHit[] =>
  hits.map((hit) => ({ ...hit, enemyStatusAfterDamage: getFrostflakeDefenceReduction }));
