import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { ROOT_PARENT_ID } from "#src/services/genshinAssets/shared/constants";
import { readFileRoots } from "#src/services/genshinAssets/world/readFileRoots";
import { toFileKey } from "#src/services/genshinAssets/world/toFileKey";
import { createTempDirectorySync } from "@esposter/shared-node/cache";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

describe(readFileRoots, () => {
  const blockName = "00000001";
  const block = `00/${blockName}.blk`;
  const file = { block, offset: 0 };
  const cabMap = new Map([
    ["cab-0", { ...file, dependencies: [] }],
    ["cab-1", { block, dependencies: [], offset: 1 }],
  ]);
  let layoutDirectory = "";

  const writeTransform = (cab: string, gameObjectId: string, parentId: string): void => {
    const directory = join(layoutDirectory, blockName, AssetType.Transform, cab);
    mkdirSync(directory, { recursive: true });
    writeFileSync(
      join(directory, `Transform#${gameObjectId}.json`),
      `{"m_Father":{"m_PathID":${parentId}},"m_GameObject":{"m_PathID":${gameObjectId},"Name":"${gameObjectId}"}}`,
    );
  };

  beforeEach(() => {
    layoutDirectory = createTempDirectorySync("file-roots-");
  });

  afterEach(() => {
    rmSync(layoutDirectory, { recursive: true });
  });

  test("a prefab file's root is its one object with no parent", async () => {
    expect.hasAssertions();

    writeTransform("cab-0", "1", ROOT_PARENT_ID);
    writeTransform("cab-0", "2", "1");
    writeTransform("cab-1", "3", ROOT_PARENT_ID);

    await expect(readFileRoots(layoutDirectory, [file], cabMap)).resolves.toStrictEqual(
      new Map([[toFileKey(file), { block, name: "1", pathId: "1" }]]),
    );
  });

  test("a file of several roots, or one never dumped, has none", async () => {
    expect.hasAssertions();

    writeTransform("cab-0", "1", ROOT_PARENT_ID);
    writeTransform("cab-0", "2", ROOT_PARENT_ID);

    await expect(readFileRoots(layoutDirectory, [file, { block, offset: 1 }], cabMap)).resolves.toStrictEqual(
      new Map(),
    );
  });
});
