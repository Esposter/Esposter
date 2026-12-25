import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { ROOT_PARENT_ID } from "#src/services/genshinAssets/shared/constants";
import { readNamedObjects } from "#src/services/genshinAssets/world/readNamedObjects";
import { createTempDirectorySync } from "@esposter/shared-node/cache";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

describe(readNamedObjects, () => {
  const block = "00000001";
  const name = "a";
  let layoutDirectory = "";

  const writeDump = (type: AssetType, file: string, dump: string, content: string): void => {
    const directory = join(layoutDirectory, block, type, file);
    mkdirSync(directory, { recursive: true });
    writeFileSync(join(directory, `${dump}.json`), content);
  };
  const createTransform = (gameObjectId: string): string =>
    `{"m_Father":{"m_PathID":${ROOT_PARENT_ID}},"m_GameObject":{"m_PathID":${gameObjectId},"Name":"${name}"}}`;

  beforeEach(() => {
    layoutDirectory = createTempDirectorySync("named-objects-");
  });

  afterEach(() => {
    rmSync(layoutDirectory, { recursive: true });
  });

  test("reads every game object of a name from its transforms, where one dump of the name is all that is left", async () => {
    expect.hasAssertions();

    writeDump(AssetType.GameObject, "cab-1", name, "");
    writeDump(AssetType.Transform, "cab-1", "Transform#1", createTransform("1"));
    writeDump(AssetType.Transform, "cab-1", "Transform#2", createTransform("2"));

    const namedObjectsMap = await readNamedObjects(layoutDirectory, new Set([name]));

    expect(namedObjectsMap).toStrictEqual(
      new Map([
        [
          name,
          [
            { block, gameObjectId: "1", name, parentId: ROOT_PARENT_ID },
            { block, gameObjectId: "2", name, parentId: ROOT_PARENT_ID },
          ],
        ],
      ]),
    );
  });

  test("passes over a file whose listing holds no such name, its transforms unread", async () => {
    expect.hasAssertions();

    writeDump(AssetType.GameObject, "cab-1", "b", "");
    // A transform no reader could parse, so reading it would throw
    writeDump(AssetType.Transform, "cab-1", "Transform#1", "");

    await expect(readNamedObjects(layoutDirectory, new Set([name]))).resolves.toStrictEqual(new Map());
  });
});
