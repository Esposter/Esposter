import type { AttackTag } from "#src/models/combat/AttackTag";

import {
  DOLOROUS_STROKE_ATTACK_TAGS,
  DOLOROUS_STROKE_SKILL_TAGS,
  IRREPARABLE_ID,
  UNFORGIVABLE_ID,
} from "#src/services/weapon/passives/constants";

// The status a hit of the given kind extends, with the cooldown its extensions keep: a normal or charged attack's
// Irreparable, a skill's or burst's Unforgivable, and none for any other hit
export const getExtendedStatus = (attackTag: AttackTag | undefined): { cooldownId: string; id: string } | undefined => {
  if (DOLOROUS_STROKE_ATTACK_TAGS.has(attackTag))
    return { cooldownId: "dolorousStrokeAttackExtensionCooldown", id: IRREPARABLE_ID };
  if (DOLOROUS_STROKE_SKILL_TAGS.has(attackTag))
    return { cooldownId: "dolorousStrokeSkillExtensionCooldown", id: UNFORGIVABLE_ID };
  return undefined;
};
