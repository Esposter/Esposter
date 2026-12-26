import { getPrefabStemVariants } from "#src/services/genshinAssets/world/getPrefabStemVariants";
import { describe, expect, test } from "vitest";

describe(getPrefabStemVariants, () => {
  test("a tree's bark, leaf and shadow meshes each name the prefab that holds them", () => {
    expect.hasAssertions();

    const prefab = "Area_Zd_Tree_Common_XueSong_01_Lod0";

    expect(getPrefabStemVariants("Area_Zd_Tree_Common_XueSong_01_Bark_Lod0")).toContain(prefab);
    expect(getPrefabStemVariants("Area_Zd_Tree_Common_XueSong_01_Leaf_Dither")).toContain(prefab);
    expect(getPrefabStemVariants("Area_Zd_Tree_Common_XueSong_01_ShadowMesh")).toContain(prefab);
  });

  test("a part named before its number is dropped from the middle of the name", () => {
    expect.hasAssertions();

    expect(getPrefabStemVariants("Area_Zd_Tree_Common_ChiSong_Bark_02_Lod0")).toContain(
      "Area_Zd_Tree_Common_ChiSong_02_Lod0",
    );
  });

  test("a prefab whose own name holds a part's word keeps it", () => {
    expect.hasAssertions();

    expect(getPrefabStemVariants("Area_Zd_Decal_Common_Snow_01")).toContain("Area_Zd_Decal_Common_Snow_01_Vo");
  });
});
