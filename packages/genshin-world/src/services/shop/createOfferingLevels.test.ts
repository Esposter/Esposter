import type { OfferingLevel } from "#src/models/offering/OfferingLevel";

import { describe } from "vitest";

// The offering levels of a table, one for each of the given level numbers, each giving one item and no reward
export const createOfferingLevels = (levels: number[]): OfferingLevel[] =>
  levels.map((level) => ({ items: [{ itemCount: 1, itemId: 1 }], level, rewards: [] }));

describe.todo("createOfferingLevels");
