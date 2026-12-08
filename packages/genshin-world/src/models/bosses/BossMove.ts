import type { BossMovePhase } from "#src/models/bosses/BossMovePhase";
import type { Element } from "#src/models/shared/Element";

// One move a boss makes: its largest hit as a share of the boss's ATK, and how long its windup and its recovery last
export interface BossMove {
  // The share of the boss's ATK its largest hit deals
  atkPercent: number;
  // The element the hit deals, unset for a physical hit
  element?: Element;
  // How often a lingering move hits, where the wiki gives the interval
  hitIntervalSeconds?: number;
  // Whether a hit of the move locks the boss onto its target, which enrages a boss that has a Fury bar
  locksOnHit?: true;
  // The move's name as the wiki gives it, most of them unofficial
  name: string;
  // The phase the boss makes the move in, unset for a move made in either
  phase?: BossMovePhase;
  recoverySeconds: number;
  windupSeconds: number;
}
