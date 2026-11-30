import type { KitHit } from "#src/models/kit/KitHit";

// A copy of a Fatal Blossom that Tectonic Tide adds the flat damage of its Fatal Reckoning stacks to, on top of the
// Bonus the hit already has
export const withFatalReckoningBonus = (hit: KitHit, bonus: number): KitHit => ({
  ...hit,
  additiveBaseDamageBonus: (combatant) => (hit.additiveBaseDamageBonus?.(combatant) ?? 0) + bonus,
});
