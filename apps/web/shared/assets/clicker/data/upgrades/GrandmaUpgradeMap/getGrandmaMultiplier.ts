import type { GrandmaUpgradeId } from "#shared/models/clicker/data/upgrade/GrandmaUpgradeId";
import type { Upgrade } from "#shared/models/clicker/data/upgrade/Upgrade";

import { EffectType } from "#shared/models/clicker/data/effect/EffectType";
import { Target } from "#shared/models/clicker/data/Target";
import { pluralize } from "@esposter/shared";

// Every grandma upgrade doubles the grandmas, so its description and effect are written once
export const getGrandmaMultiplier = (): Pick<Upgrade<GrandmaUpgradeId>, "description" | "effects"> => ({
  description: `${pluralize(Target.Grandma)} are **twice** as efficient.`,
  effects: [{ configuration: { type: EffectType.Multiplicative }, targets: [Target.Grandma], value: 2 }],
});
