import { describe } from "vitest";

// A stream's cells: one cell of one group, setting chunk 1 aside for while scene tag 1 holds and chunk 2 for while it
// Does not
export const writeSceneTagCells = (): Buffer =>
  Buffer.from([0x81, 0x01, 0x02, 0x01, 0x80, 0x01, 0x07, 0x01, 0x01, 0x01, 0x01, 0x02, 0x01]);

describe.todo("writeSceneTagCells");
