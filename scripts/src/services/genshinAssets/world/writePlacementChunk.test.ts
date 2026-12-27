import { writeFloats } from "#src/services/genshinAssets/world/writeFloats.test";
import { describe } from "vitest";

// A chunk of one record of a position along x alone
export const writePlacementChunk = (x: number): Buffer =>
  Buffer.concat([Buffer.from([0x02, 0x01, 0x10, 0x01]), writeFloats(x)]);

describe.todo("writePlacementChunk");
