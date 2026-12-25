import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { fitWeaponModel } from "#src/services/genshinAssets/fit/fitWeaponModel";
import { createTempDirectorySync } from "@esposter/shared-node/cache";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

describe(fitWeaponModel, () => {
  const FOLDER = "Equip_Sword_";
  const MESH = "Equip_Sword__Model";
  const COLOUR = 0xff0000;
  let assetDirectory: string;

  beforeEach(() => {
    assetDirectory = createTempDirectorySync("weapon-model-");
    for (const type of [AssetType.Mesh, AssetType.Texture2D]) mkdirSync(join(assetDirectory, type));
    writeFileSync(
      join(assetDirectory, AssetType.Mesh, `${MESH}.obj`),
      "v 0 0 0\nv 1 0 0\nv 0 1 0\nvt 0 0\nvt 1 0\nvt 0 1\nf 1/1 2/2 3/3\n",
    );
  });

  afterEach(() => {
    rmSync(assetDirectory, { force: true, recursive: true });
  });

  test("a blade with only its unawakened texture is painted by it", async () => {
    expect.hasAssertions();

    await sharp({ create: { background: { b: 0, g: 0, r: 255 }, channels: 3, height: 1, width: 1 } })
      .png()
      .toFile(join(assetDirectory, AssetType.Texture2D, `${FOLDER}_Tex_Diffuse.png`));
    const stacks = await fitWeaponModel(assetDirectory, { folder: FOLDER, mesh: MESH });

    expect(new Set(stacks.flatMap(({ sections }) => sections.flatMap(({ colors }) => colors)))).toStrictEqual(
      new Set([COLOUR]),
    );
  });
});
