import { getWeaponIconOutlines } from "#src/services/genshinAssets/fit/getWeaponIconOutlines";
import { PNG_EXTENSION } from "#src/services/genshinAssets/shared/constants";
import { createTempDirectory } from "@esposter/shared-node/cache";
import { rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { describe, expect, onTestFinished, test } from "vitest";

describe(getWeaponIconOutlines, () => {
  const iconWidth = 64;
  const iconHeight = 32;
  const paintedIcon = "UI_EquipIcon_Test_Painted";
  const clearIcon = "UI_EquipIcon_Test_Clear";
  const paintedId = 11101;
  const clearId = 11102;
  const missingId = 11103;

  test("a published icon record holds outlines and no pixel", async () => {
    expect.hasAssertions();

    const directory = await createTempDirectory("weapon-icons-");
    onTestFinished(async () => {
      await rm(directory, { force: true, recursive: true });
    });
    // The painted icon's left half is whole and its right half clear. The clear icon is all clear, and the missing
    // Icon is not in the folder at all
    const painted = Buffer.alloc(iconWidth * iconHeight * 4);
    for (let y = 0; y < iconHeight; y++)
      for (let x = 0; x < iconWidth / 2; x++) painted[(y * iconWidth + x) * 4 + 3] = 255;
    await writeFile(
      join(directory, `${paintedIcon}${PNG_EXTENSION}`),
      await sharp(painted, { raw: { channels: 4, height: iconHeight, width: iconWidth } })
        .png()
        .toBuffer(),
    );
    await writeFile(
      join(directory, `${clearIcon}${PNG_EXTENSION}`),
      await sharp(Buffer.alloc(iconWidth * iconHeight * 4), {
        raw: { channels: 4, height: iconHeight, width: iconWidth },
      })
        .png()
        .toBuffer(),
    );
    const rows = [
      { icon: paintedIcon, id: paintedId },
      { icon: clearIcon, id: clearId },
      { icon: "UI_EquipIcon_Test_Missing", id: missingId },
    ];

    await expect(getWeaponIconOutlines(rows, directory)).resolves.toStrictEqual({
      [String(paintedId)]: [
        [
          [0, 0],
          [0.5, 0],
          [0.5, 1],
          [0, 1],
        ],
      ],
    });
  });
});
