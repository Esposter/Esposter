import type { TimeTrialMarker } from "#src/models/puzzle/TimeTrialMarker";

import { createTimeTrialChallenge } from "#src/services/puzzle/createTimeTrialChallenge";
import { describe } from "vitest";

// A marker with a two-target challenge at a point off the origin, which a suite overrides only in the fields it reads
export const createTimeTrialMarker = (overrides: Partial<TimeTrialMarker> = {}): TimeTrialMarker => ({
  challenge: { ...createTimeTrialChallenge(), targetCount: 2 },
  id: "id",
  position: { x: 3, z: -4 },
  ...overrides,
});

describe.todo("createTimeTrialMarker");
