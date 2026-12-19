import { BLOCKS_DIRECTORY_NAME } from "#src/services/genshinAssets/blocks/constants";
import { placeCabMap } from "#src/services/genshinAssets/shared/placeCabMap";
import { readCabMap } from "#src/services/recreation/animeStudio/readCabMap";
import { writeCabMap } from "#src/services/recreation/animeStudio/writeCabMap";
import { setupTemporaryRoot } from "#src/services/shared/setupTemporaryRoot.test";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

describe(placeCabMap, () => {
  const getRoot = setupTemporaryRoot("cab-map-");

  test("only the tool copy uses the receiving machine's block folder", async () => {
    expect.hasAssertions();

    const map = join(getRoot(), "map.bin");
    const copy = join(getRoot(), "tool", "map.bin");
    const blocks = join(getRoot(), "local", BLOCKS_DIRECTORY_NAME);
    const record = { block: "00/1.blk", dependencies: [], name: "cab", offset: 0 };
    const portableMap = { baseFolder: BLOCKS_DIRECTORY_NAME, records: [record] };
    await writeFile(map, writeCabMap(portableMap));
    await placeCabMap(map, copy, blocks);
    const localMap = readCabMap(await readFile(copy));
    const storedMap = readCabMap(await readFile(map));

    expect(localMap).toStrictEqual({ baseFolder: blocks, records: [{ ...record, block: join("00", "1.blk") }] });
    expect(storedMap).toStrictEqual(portableMap);
  });
});
