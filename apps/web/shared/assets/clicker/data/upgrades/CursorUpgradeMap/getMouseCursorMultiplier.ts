import type { CursorUpgradeId } from "#shared/models/clicker/data/upgrade/CursorUpgradeId";
import type { Upgrade } from "#shared/models/clicker/data/upgrade/Upgrade";

import { EffectType } from "#shared/models/clicker/data/effect/EffectType";
import { Target } from "#shared/models/clicker/data/Target";
import { pluralize } from "@esposter/shared";

// The mouse and the cursors are twice as efficient, so the description and effect of each upgrade that says so are
// Written once here
export const getMouseCursorMultiplier = (): Pick<Upgrade<CursorUpgradeId>, "description" | "effects"> => ({
  description: `The ${Target.Mouse} and ${pluralize(Target.Cursor)} are **twice** as efficient.`,
  effects: [{ configuration: { type: EffectType.Multiplicative }, targets: [Target.Mouse, Target.Cursor], value: 2 }],
});
