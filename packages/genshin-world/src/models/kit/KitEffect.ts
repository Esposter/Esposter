import type { KitAntiCold } from "#src/models/kit/KitAntiCold";
import type { KitBubble } from "#src/models/kit/KitBubble";
import type { KitBuff } from "#src/models/kit/KitBuff";
import type { KitCrystallizeShard } from "#src/models/kit/KitCrystallizeShard";
import type { KitDendroCore } from "#src/models/kit/KitDendroCore";
import type { KitElementCriticalDamage } from "#src/models/kit/KitElementCriticalDamage";
import type { KitField } from "#src/models/kit/KitField";
import type { KitInfusion } from "#src/models/kit/KitInfusion";
import type { KitPickUp } from "#src/models/kit/KitPickUp";
import type { KitShield } from "#src/models/kit/KitShield";
import type { KitStance } from "#src/models/kit/KitStance";
import type { KitStatus } from "#src/models/kit/KitStatus";
import type { KitSummon } from "#src/models/kit/KitSummon";
import type { KitTaunt } from "#src/models/kit/KitTaunt";

// A live effect on the deployed team, kept in the field's list and ticked each step, until its seconds run out
// Its id, where it has one, is the name its character's kit finds it by among the team's effects,
// So that a kit reading the effects again finds it by that name
export type KitEffect =
  | KitAntiCold
  | KitBubble
  | KitBuff
  | KitCrystallizeShard
  | KitDendroCore
  | KitElementCriticalDamage
  | KitField
  | KitInfusion
  | KitPickUp
  | KitShield
  | KitStance
  | KitStatus
  | KitSummon
  | KitTaunt;
