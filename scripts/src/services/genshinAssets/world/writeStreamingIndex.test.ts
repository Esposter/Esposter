import type { StreamingIndexEntry } from "#src/models/genshinAssets/world/StreamingIndexEntry";

import { writeUint32s } from "#src/services/genshinAssets/world/writeUint32s.test";
import { describe } from "vitest";

// A streaming index's raw export, whose name does not fill its last word
export const writeStreamingIndex = (entries: readonly StreamingIndexEntry[]): Buffer =>
  Buffer.concat([
    Buffer.alloc(28),
    writeUint32s(1),
    Buffer.from("a\0\0\0"),
    writeUint32s(entries.length),
    ...entries.map(({ end, hash }) => writeUint32s(end, Number(hash), 0)),
  ]);

describe.todo("writeStreamingIndex");
