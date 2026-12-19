import type { CabMapRecord } from "#src/models/recreation/animeStudio/CabMapRecord";

import { BLOCKS_DIRECTORY_NAME } from "#src/services/genshinAssets/blocks/constants";
import { mergeCabMaps } from "#src/services/genshinAssets/blocks/mergeCabMaps";
import { readCabMap } from "#src/services/recreation/animeStudio/readCabMap";
import { writeCabMap } from "#src/services/recreation/animeStudio/writeCabMap";
import { describe, expect, test } from "vitest";

const writeRecords = (baseFolder: string, records: CabMapRecord[]): Buffer => writeCabMap({ baseFolder, records });

describe(mergeCabMaps, () => {
  test("the merged CAB map holds portable paths", () => {
    expect.hasAssertions();

    const first = writeRecords("shard-a", [
      { block: String.raw`00\b.blk`, dependencies: ["cab-c"], name: "CAB-b", offset: 8 },
      { block: "00/a.blk", dependencies: [], name: "CAB-a", offset: 0 },
    ]);
    const second = writeRecords("shard-b", [
      { block: "01/duplicate.blk", dependencies: [], name: "cab-a", offset: 24 },
      { block: "01/c.blk", dependencies: ["CAB-b"], name: "CAB-c", offset: 0 },
    ]);

    expect(readCabMap(mergeCabMaps([first, second]))).toStrictEqual({
      baseFolder: BLOCKS_DIRECTORY_NAME,
      records: [
        { block: "00/a.blk", dependencies: [], name: "CAB-a", offset: 0 },
        { block: "00/b.blk", dependencies: ["cab-c"], name: "CAB-b", offset: 8 },
        { block: "01/c.blk", dependencies: ["CAB-b"], name: "CAB-c", offset: 0 },
      ],
    });
  });
});
