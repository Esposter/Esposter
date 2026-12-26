import type { IndexedAsset } from "#src/models/recreation/animeStudio/IndexedAsset";

import { namePrefabMeshes } from "#src/services/genshinAssets/world/namePrefabMeshes";
import { describe, expect, test } from "vitest";

const createMesh = (name: string): IndexedAsset => ({ block: "", name, offset: 0, pathId: "", type: "" });

describe(namePrefabMeshes, () => {
  test("a prefab is reached through its parts' meshes, and a mesh of no named prefab is left out", () => {
    expect.hasAssertions();

    const prefab = "Area_Zd_Tree_Common_XueSong_01_Lod0";
    const bark = createMesh("Area_Zd_Tree_Common_XueSong_01_Bark_Lod0");

    expect(namePrefabMeshes([bark, createMesh("Area_Zd_Rock_Common_01_Lod0")], new Set([prefab]))).toStrictEqual([
      { ...bark, meshName: bark.name, name: prefab },
    ]);
  });
});
