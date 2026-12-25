import type { PaletteColour } from "#src/models/genshinAssets/palette/PaletteColour";
import type { PaletteRegion } from "#src/models/genshinAssets/palette/PaletteRegion";
import type { GameDataBuild } from "#src/models/shared/GameDataBuild";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { computeDominantColour } from "#src/services/genshinAssets/palette/computeDominantColour";
import { matchFamilyTextures } from "#src/services/genshinAssets/palette/matchFamilyTextures";
import { PaletteFamilyMap } from "#src/services/genshinAssets/palette/PaletteFamilyMap";
import { readFamilyTexels } from "#src/services/genshinAssets/palette/readFamilyTexels";
import { readFamilyTextures } from "#src/services/genshinAssets/palette/readFamilyTextures";
import { EXTRACTED_DIRECTORY } from "#src/services/genshinAssets/shared/constants";
import { BYTE } from "#src/services/shared/constants";
import { toSrgb } from "#src/services/shared/toSrgb";
import { GameDataset } from "genshin-world/definitions";
import { readdir } from "node:fs/promises";
import { join } from "node:path";

// Each kit field's colour is sampled from the diffuse textures of the families that feed it, each under the tint of the
// Material it is named after.
// The region's palette is one record under its own key.
// Each colour is printed with its families, texel count and spread, the evidence it is kept on.
export const sampleRegionPalette = async (region: PaletteRegion): Promise<GameDataBuild> => {
  const assetDirectory = join(EXTRACTED_DIRECTORY, region, "assets");
  const fileNames = await readdir(join(assetDirectory, AssetType.Texture2D));
  const notes: string[] = [];
  const palette: Record<string, PaletteColour> = {};
  for (const [field, fieldFamilies] of Object.entries(PaletteFamilyMap[region])) {
    // Only the families with a diffuse texture in the extraction are read, so the evidence names those alone
    const families = fieldFamilies.filter((family) => matchFamilyTextures(fileNames, [family]).length > 0);
    if (families.length === 0) {
      notes.push(`${region} ${field}: no diffuse texture of its families in the extraction, left provisional`);
      continue;
    }
    /* oxlint-disable-next-line sequential-loops/no-await-in-loop -- Bounded concurrency: one field's decoded texels are
       held in memory at a time */
    const texels = await readFamilyTexels(await readFamilyTextures(assetDirectory, fileNames, families));
    // Where every texel is transparent, the field has no colour to read.
    // It is left provisional, as a field with no opaque texel is.
    if (texels.length === 0) {
      notes.push(`${region} ${field}: no opaque texel in its families' diffuse textures, left provisional`);
      continue;
    }
    const { linear, spread, texelCount } = computeDominantColour(texels);
    const hex = `#${linear
      .map((channel) =>
        Math.round(toSrgb(channel) * BYTE)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")}`;
    palette[field] = { families, hex, linear, spread, texelCount };
    notes.push(
      `${region} ${field}: ${hex}, ${texelCount} texels in its largest cluster, from ${families.join(", ")}, spread ${spread.toFixed(4)} linear`,
    );
  }
  return { notes, objects: { [`${GameDataset.Regions}/${region}/palette`]: palette } };
};
