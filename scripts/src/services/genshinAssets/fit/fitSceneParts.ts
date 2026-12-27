import type { FarTints } from "#src/models/genshinAssets/farModels/FarTints";
import type { PartSource } from "#src/models/genshinAssets/fit/PartSource";
import type { ScenePart } from "#src/models/genshinAssets/fit/ScenePart";
import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { SceneLayout } from "genshin-engine";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { runFitShards } from "#src/services/genshinAssets/fit/runFitShards";
import { getComponentDirectory } from "#src/services/genshinAssets/shared/getComponentDirectory";
import { stat } from "node:fs/promises";
import { join } from "node:path";

// Every part a component's scene stands, each fitted once by the worker given, in its mesh's own frame, by the part's
// Name in order, its paint held to the far models' tints where a region has them. The parts are dealt out over the
// Machine's cores in order of their meshes' size, so each core takes a like share of the large ones. A part the worker
// Finds nothing to draw of is left out
export const fitSceneParts = async <TFitted>(
  component: DerivedAssetComponent,
  parts: readonly ScenePart[],
  materials: SceneLayout["materials"],
  workerUrl: URL,
  { partTints, tileTints }: FarTints = { partTints: {}, tileTints: {} },
): Promise<Record<string, TFitted>> => {
  const { assets } = getComponentDirectory(component);
  const partSourceMap = new Map(
    parts.map(({ materials: names, mesh, part }): [string, PartSource] => [
      part,
      {
        farTints: { ...tileTints, ...partTints[part] },
        materials: names.flatMap((name) => materials[name] ?? []),
        mesh,
        part,
      },
    ]),
  );
  const sizedSources = await Promise.all(
    Array.from(partSourceMap.values(), async (source) => {
      const { size } = await stat(join(assets, AssetType.Mesh, `${source.mesh}.obj`));
      return { size, source };
    }),
  );
  const fittedParts = await runFitShards<[part: string, fitted: TFitted | undefined]>(
    workerUrl,
    assets,
    sizedSources
      .toSorted((firstSource, secondSource) => secondSource.size - firstSource.size)
      .map(({ source }) => source),
  );
  return Object.fromEntries(
    fittedParts
      .flatMap(([part, fitted]): [string, TFitted][] => (fitted ? [[part, fitted]] : []))
      .toSorted(([first], [second]) => first.localeCompare(second)),
  );
};
