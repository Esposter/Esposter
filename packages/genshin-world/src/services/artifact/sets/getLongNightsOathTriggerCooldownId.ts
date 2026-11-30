import type { AttackTag } from "#src/models/combat/AttackTag";

import { ID_SEPARATOR } from "@esposter/shared";

// Each attack's own trigger cooldown, so a Plunging Attack's trigger does not hold back a Charged Attack's
export const getLongNightsOathTriggerCooldownId = (attackTag: AttackTag): string =>
  `longNightsOathTriggerCooldown${ID_SEPARATOR}${attackTag}`;
