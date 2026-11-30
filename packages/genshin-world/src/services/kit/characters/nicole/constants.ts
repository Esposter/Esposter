import type { KitHitbox } from "#src/models/kit/KitHitbox";

import { AttackTag } from "#src/models/combat/AttackTag";

// The buff's source is gcsim's skillBuffKey: a recast deletes the buff it gave before its own snapshot, so it restarts
export const SKILL_BUFF_SOURCE = "grace-of-kenosis";
export const ASCENSION_1_AMOUNT = 300;
export const ASCENSION_1_SOURCE = "nicole-a1";
export const CONSTELLATION_2_SOURCE = "nicole-c2";
export const CONSTELLATION_2_RADIUS = 10;
export const CONSTELLATION_2_RES_REDUCTION = 0.25;
export const CONSTELLATION_2_TICK_SECONDS = 0.3;
export const CONSTELLATION_2_STATUS_SECONDS = 1;
export const CONSTELLATION_2_TICKER_ID = "nicole-c2-ticker";
export const CONSTELLATION_2_HITBOX: KitHitbox = {
  offset: { x: 0, z: 0 },
  shape: { kind: "circle", radius: CONSTELLATION_2_RADIUS },
};
export const CONSTELLATION_4_STACKS = 8;
export const CONSTELLATION_4_SECONDS = 20;
export const CONSTELLATION_4_ID = "nicole-c4";
export const CONSTELLATION_4_ICD_SECONDS = 16;
export const CONSTELLATION_4_ICD_ID = "nicole-c4-icd";
export const CONSTELLATION_4_ATTACK_TAGS = new Set<AttackTag>([
  AttackTag.ChargedAttack,
  AttackTag.ElementalBurst,
  AttackTag.ElementalSkill,
  AttackTag.NormalAttack,
  AttackTag.PlungingAttack,
]);
// Her sixth constellation ignores 40% of the defence of each hit an upgraded character lands, its own and the team's,
// As gcsim's c6Init does, and its upgrades last for as long as her skill's buff stands, her own and each one she gives
// The Team, as gcsim's c6SelfBuffDur and c6OnUpgrade do
export const CONSTELLATION_6_DEFENCE_IGNORED = 0.4;
// A projection lands 30 frames after the hit that starts it, gcsim's projectionHitmark
export const PROJECTION_FRAMES = 30;
// A projection reaches its enemies by its hitbox alone, so its hit has no area of its own
export const PROJECTION_HIT_AREA = { angle: 0, height: 0, radius: 0 };
