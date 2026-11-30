import type { KitEffect } from "#src/models/kit/KitEffect";

import { getBuffs } from "#src/services/weapon/passives/getBuffs.test";
import { describe } from "vitest";

// The amount, attribute and seconds left of each buff the effects hold, in the order they were added
export const getBuffSummaries = (effects: readonly KitEffect[]) =>
  getBuffs(effects).map(({ amount, attribute, secondsRemaining }) => ({ amount, attribute, secondsRemaining }));

describe.todo("getBuffSummaries");
