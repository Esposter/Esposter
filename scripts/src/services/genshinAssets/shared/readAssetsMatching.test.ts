import { readAssetsMatching } from "#src/services/genshinAssets/shared/readAssetsMatching";
import { setupIndexFixture } from "#src/services/genshinAssets/shared/setupIndexFixture.test";
import { describe, expect, test } from "vitest";

describe(readAssetsMatching, () => {
  const FIXTURE_LINES = [
    "Eff_Water_Ripple_03\tParticleSystem\t00/00000890.blk\t5392588180762424420\t0",
    "Eff_Water_Ripple_04\tMesh\t00/00000891.blk\t42\t1",
    "Eff_Cast_01\tMesh\t00/00000891.blk\t43\t1",
  ];
  const getIndexPath = setupIndexFixture("index-find-", FIXTURE_LINES);

  test("a name pattern prints each index row's type, block and path ID", async () => {
    expect.hasAssertions();

    await expect(
      readAssetsMatching(/^Eff_Water_Ripple_/u, { indexCommand: "", indexPath: getIndexPath() }),
    ).resolves.toStrictEqual([
      {
        block: "00/00000890.blk",
        name: "Eff_Water_Ripple_03",
        offset: 0,
        pathId: "5392588180762424420",
        type: "ParticleSystem",
      },
      { block: "00/00000891.blk", name: "Eff_Water_Ripple_04", offset: 1, pathId: "42", type: "Mesh" },
    ]);
  });
});
