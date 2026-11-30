import type { KitHit } from "#src/models/kit/KitHit";

const BURST_LOW_HEALTH_HIT_COUNT = 12;

// The burst's hits at half her HP or less: the record's, then each further one a gap on from the last, as gcsim's loop
// Casts them. The gap is the record's own between its last two hits
export const toLowHealthBurstHits = (hits: KitHit[]): KitHit[] => {
  const lastHit = hits.at(-1);
  const previousHit = hits.at(-2);
  if (!lastHit || !previousHit) return hits;
  const gapSeconds = lastHit.hitmarkSeconds - previousHit.hitmarkSeconds;
  return [
    ...hits,
    ...Array.from({ length: BURST_LOW_HEALTH_HIT_COUNT - hits.length }, (_value, index) => ({
      ...lastHit,
      hitmarkSeconds: lastHit.hitmarkSeconds + (index + 1) * gapSeconds,
    })),
  ];
};
