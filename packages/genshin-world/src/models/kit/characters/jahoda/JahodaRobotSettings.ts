import type { AttackArea } from "#src/models/kit/AttackArea";
import type { KitHit } from "#src/models/kit/KitHit";

// The robots' timings and the strike they deal, as the record gives them. A robot checks its circle for an aura from
// Its first check, then every interval while it finds none, and the next robot checks a spacing after the one before.
// Once a robot absorbs an element it strikes the nearest enemies from the first strike after the absorb, then every
// Strike interval, until the burst's seconds end
export interface JahodaRobotSettings {
  absorbArea: AttackArea;
  // The energy each absorb gives her, from Constellation 4
  absorbEnergy: number;
  absorbFirstSeconds: number;
  absorbIntervalSeconds: number;
  absorbSpacingSeconds: number;
  robotCount: number;
  strikeFirstSeconds: number;
  strikeHit: KitHit;
  strikeIntervalSeconds: number;
  strikeTargetCount: number;
}
