import type { SceneObject } from "#src/models/genshinAssets/shared/SceneObject";
import type { CabEntry } from "#src/models/recreation/animeStudio/CabEntry";

import { toObjectKey } from "#src/services/genshinAssets/shared/toObjectKey";
import { getPrefabMeshMap } from "#src/services/genshinAssets/weapons/getPrefabMeshMap";
import { describe, expect, test } from "vitest";

describe(getPrefabMeshMap, () => {
  const FILE = "cab-a";
  const BLOCK = "00/00000001.blk";
  const FOLDER = "Equip_Sword_Silver";
  const UNDRAWN_FOLDER = "Equip_Sword_Template";
  const MESH = { block: BLOCK, name: "Equip_Sword_Blunt_Model", pathId: "30" };
  const cabMap = new Map<string, CabEntry>([[FILE, { block: BLOCK, dependencies: [], offset: 0 }]]);
  const createObject = (overrides: Partial<SceneObject>): SceneObject => ({
    block: "00000001",
    childIds: [],
    components: [],
    file: FILE,
    gameObjectId: "10",
    name: FOLDER,
    parentFile: FILE,
    parentId: "0",
    position: [0, 0, 0],
    rotation: [0, 0, 0, 1],
    scale: [1, 1, 1],
    transformId: "11",
    ...overrides,
  });
  // The prefab's root, and under it the object that draws the mesh, which the game misspells for one weapon
  const root = createObject({ childIds: ["21"] });
  const model = createObject({
    gameObjectId: "20",
    name: "Equip_Sword_Sliver_Model",
    parentId: "11",
    transformId: "21",
  });
  const layout = {
    gameObjectDrawingMap: new Map([
      [
        toObjectKey(FILE, model.gameObjectId),
        { materials: [], mesh: MESH.name, pointers: [{ fileIndex: 0, pathId: MESH.pathId }] },
      ],
    ]),
    objects: [root, model],
  };

  test("a weapon wearing another's mesh pairs with the mesh its prefab draws", () => {
    expect.hasAssertions();

    expect(getPrefabMeshMap([FOLDER, UNDRAWN_FOLDER], layout, cabMap, [MESH])).toStrictEqual(
      new Map([[FOLDER, MESH.name]]),
    );
  });
});
