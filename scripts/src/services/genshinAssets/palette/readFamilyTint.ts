import type { ExportedMaterial } from "#src/models/genshinAssets/shared/ExportedMaterial";
import type { Vector } from "#src/models/shared/Vector";

import { createDiffuseTint } from "#src/services/genshinAssets/palette/createDiffuseTint";
import { toMaterialValues } from "#src/services/genshinAssets/shared/toMaterialValues";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// The tint a family's texture is drawn under, from the exported material the family is named after. The tint is a
// Colour in every shader that declares it, so the material is read with no shader's names beside it. A family whose
// Name no exported material has is drawn as painted
export const readFamilyTint = async (
  materialDirectory: string,
  family: string,
): Promise<((alpha: number) => Vector) | undefined> => {
  const materialPath = join(materialDirectory, `${family}.json`);
  if (!existsSync(materialPath)) return undefined;
  const material = parseMachineJson<ExportedMaterial>(await readFile(materialPath, "utf8"));
  return createDiffuseTint(toMaterialValues(material, [], { colorNames: new Set(), vectorNames: new Set() }));
};
