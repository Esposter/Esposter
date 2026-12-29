import type { Lamp } from "#src/models/lamps/Lamp";

import { describe } from "vitest";

// A white lamp at the origin that reaches a metre every way, with what a suite sets of it in place
export const createLamp = (lamp: Partial<Lamp> = {}): Lamp => ({
  color: [1, 1, 1],
  position: [0, 0, 0],
  reach: 1,
  shine: 0,
  softness: 0,
  wrap: 0,
  ...lamp,
});

describe.todo("createLamp");
