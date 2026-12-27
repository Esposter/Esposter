import type { FarVertex } from "#src/models/genshinAssets/farModels/FarVertex";
import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { ExportedMesh } from "#src/models/genshinAssets/shared/ExportedMesh";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { FAR_MODEL_SUFFIX } from "#src/services/genshinAssets/farModels/constants";
import { getFarModelDirectory } from "#src/services/genshinAssets/farModels/getFarModelDirectory";
import { toFarVertices } from "#src/services/genshinAssets/farModels/toFarVertices";
import { getComponentDirectory } from "#src/services/genshinAssets/shared/getComponentDirectory";
import { readSceneLayout } from "#src/services/genshinAssets/shared/readSceneLayout";
import { readWorldOrigin } from "#src/services/genshinAssets/world/readWorldOrigin";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { join, parse } from "node:path";

// The far models `extract` exported for a region, by their area's name, which hold the colours the game bakes for every
// Part of it. Each is set where the root it is saved under stands, which is unturned and unscaled. One whose root is
// Packed apart from it is left out
export const readFarModels = async (component: DerivedAssetComponent): Promise<Map<string, FarVertex[]>> => {
  const { layout, models } = getFarModelDirectory(getComponentDirectory(component).world);
  const meshDirectory = join(models, AssetType.Mesh);
  if (!existsSync(meshDirectory))
    throw new InvalidOperationError(Operation.Read, component, "has no far models: run extract for it first");
  const names = new Set((await readdir(meshDirectory)).map((file) => parse(file).name));
  if (names.size === 0) return new Map();
  const [{ objects }, origin] = await Promise.all([readSceneLayout(layout), readWorldOrigin(component)]);
  return new Map(
    await Promise.all(
      objects
        .filter(({ name }) => names.has(name))
        .map(async ({ name, position }) => {
          const mesh = parseMachineJson<ExportedMesh>(await readFile(join(meshDirectory, `${name}.json`), "utf8"));
          return [name.replace(FAR_MODEL_SUFFIX, ""), toFarVertices(mesh, position, origin)] as const;
        }),
    ),
  );
};
