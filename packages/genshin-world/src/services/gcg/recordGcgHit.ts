import type { GcgCharacterState } from "#src/models/gcg/GcgCharacterState";
import type { GcgDealtDamage } from "#src/models/gcg/GcgDealtDamage";
import type { GcgReactionKind } from "#src/models/gcg/GcgReactionKind";

// Records a hit that lands on a standing character, with the reaction it triggered if it triggered one
export const recordGcgHit = (
  dealt: GcgDealtDamage[],
  hit: GcgCharacterState,
  damageType: GcgDealtDamage["damageType"],
  reaction?: GcgReactionKind,
): void => {
  if (hit.hp > 0) dealt.push({ damageType, ...(reaction === undefined ? {} : { reaction }) });
};
