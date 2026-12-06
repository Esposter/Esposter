import type { Upgrade } from "#shared/models/clicker/data/upgrade/Upgrade";

import { EffectType } from "#shared/models/clicker/data/effect/EffectType";
import { Target } from "#shared/models/clicker/data/Target";
import { CursorUpgradeId } from "#shared/models/clicker/data/upgrade/CursorUpgradeId";

// Each fingers upgrade multiplies the gain from the Thousand Fingers by its own value.
// Both its description and its effect are written once from that value
export const getFingersMultiplier = (value: number): Pick<Upgrade<CursorUpgradeId>, "description" | "effects"> => ({
  description: `Multiplies the gain from ${CursorUpgradeId.ThousandFingers} by **${value}**.`,
  effects: [
    {
      configuration: { itemType: Target.Upgrade, type: EffectType.Multiplicative },
      targets: [CursorUpgradeId.ThousandFingers],
      value,
    },
  ],
});
