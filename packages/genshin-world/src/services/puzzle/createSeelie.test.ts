import type { Seelie } from "#src/models/puzzle/Seelie";

import { SeelieState } from "#src/models/puzzle/SeelieState";
import { describe } from "vitest";

// A Seelie resting at the origin with its court ten metres along x, which a suite overrides only in the fields it reads
export const createSeelie = (overrides: Partial<Seelie> = {}): Seelie => ({
  court: { x: 10, z: 0 },
  id: "id",
  progress: 0,
  start: { x: 0, z: 0 },
  state: SeelieState.Resting,
  unfollowedSeconds: 0,
  ...overrides,
});

describe.todo("createSeelie");
