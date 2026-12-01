import type { HomeProgress } from "#src/models/home/HomeProgress";

import { describe } from "vitest";

const EPOCH = Temporal.Instant.fromEpochMilliseconds(0);

// A realm with nothing learned, made, claimed, ordered or companioned, its stores empty as of the epoch, with the
// Fields given overriding these
export const createHomeProgress = (overrides: Partial<HomeProgress> = {}): HomeProgress => ({
  claimedRewardIds: [],
  companionIds: [],
  learnedBlueprintIds: [],
  madeBlueprintIds: [],
  orders: [],
  realmBounty: 0,
  realmBountyAccruedAt: EPOCH,
  realmCurrency: 0,
  realmCurrencyAccruedAt: EPOCH,
  trustExp: 0,
  ...overrides,
});

describe.todo("createHomeProgress");
