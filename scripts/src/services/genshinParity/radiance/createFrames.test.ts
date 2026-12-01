import type { RadianceFrames } from "#src/models/genshinParity/radiance/RadianceFrames";

import { createMask } from "#src/services/genshinParity/radiance/createMask.test";
import { createRow } from "#src/services/genshinParity/radiance/createRow.test";
import { describe } from "vitest";

export const createFrames = (overrides: Partial<RadianceFrames>): RadianceFrames => ({
  families: ["Walkway"],
  family: createMask([0, 0]),
  height: 1,
  ours: createRow([128, 128]),
  reference: createRow([128, 128]),
  scored: new Uint8Array([1, 1]),
  shadow: createMask([1, 0]),
  width: 2,
  ...overrides,
});

describe.todo("createFrames");
