import type { StormterrorFight } from "#src/models/bosses/StormterrorFight";
import type { EnemyCamp } from "#src/models/enemy/EnemyCamp";

// A challenge run in the arena: the camp of the wave in play, and the defeats and the time it has counted so far
export interface DomainChallengeRun {
  camp: EnemyCamp;
  defeats: number;
  defeatsInWave: number;
  elapsedMilliseconds: number;
  // The shield breaks the arena's enemy took since the last step, which Stormterror's fight counts
  pendingShieldBreaks: number;
  // Stormterror's fight, held only by a run whose arena holds Stormterror
  stormterrorFight?: StormterrorFight | undefined;
  waveIndex: number;
}
