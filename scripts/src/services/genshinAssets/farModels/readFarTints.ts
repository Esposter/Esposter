import type { FarMatch } from "#src/models/genshinAssets/farModels/FarMatch";
import type { FarPaintSource } from "#src/models/genshinAssets/farModels/FarPaintSource";
import type { FarTints } from "#src/models/genshinAssets/farModels/FarTints";
import type { ScenePart } from "#src/models/genshinAssets/fit/ScenePart";
import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { SceneLayout } from "genshin-engine";

import { computeFarTints } from "#src/services/genshinAssets/farModels/computeFarTints";
import { FAR_VERTEX_SIZE } from "#src/services/genshinAssets/farModels/constants";
import { readFarModels } from "#src/services/genshinAssets/farModels/readFarModels";
import { runFitShards } from "#src/services/genshinAssets/fit/runFitShards";
import { getComponentDirectory } from "#src/services/genshinAssets/shared/getComponentDirectory";

// How wide in metres the cells are that say whether a part stands by a far model at all, wider than the largest part
const CELL_SIZE = 128;
// How many of a part's copies are compared, which all wear the same paint
const MAX_PLACES = 8;
const NEIGHBOURS = [-1, 0, 1] as const;
const toCell = (value: number): number => Math.floor(value / CELL_SIZE);
// The tints the game's far models of a region give its parts, read off every part that stands in one
export const readFarTints = async (
  region: DerivedAssetComponent,
  parts: readonly ScenePart[],
  materials: SceneLayout["materials"],
): Promise<FarTints> => {
  const vertices = [...(await readFarModels(region)).values()].flat();
  const farVertices = new Float32Array(
    new SharedArrayBuffer(vertices.length * FAR_VERTEX_SIZE * Float32Array.BYTES_PER_ELEMENT),
  );
  const cells = new Set<string>();
  for (const [index, { colour, normal, position }] of vertices.entries()) {
    farVertices.set([...position, ...normal, ...colour], index * FAR_VERTEX_SIZE);
    for (const dx of NEIGHBOURS)
      for (const dz of NEIGHBOURS) cells.add(`${toCell(position[0]) + dx},${toCell(position[2]) + dz}`);
  }
  const partPlacesMap = Map.groupBy(
    parts.filter(({ position: [x, , z] }) => cells.has(`${toCell(x)},${toCell(z)}`)),
    ({ part }) => part,
  );
  const sources = Array.from(partPlacesMap, ([part, places]): FarPaintSource[] => {
    const [place] = places;
    if (!place) return [];
    const step = Math.ceil(places.length / MAX_PLACES);
    return [
      {
        farVertices,
        materials: place.materials.flatMap((name) => materials[name] ?? []),
        mesh: place.mesh,
        part,
        places: places
          .filter((_place, index) => index % step === 0)
          .map(({ position, rotation, scale }) => ({ position, rotation, scale })),
      },
    ];
  }).flat();
  const partMatches = await runFitShards<[part: string, matches: Record<string, FarMatch[]>]>(
    new URL("farPaintWorker.ts", import.meta.url),
    getComponentDirectory(region).assets,
    sources,
  );
  return computeFarTints(partMatches);
};
