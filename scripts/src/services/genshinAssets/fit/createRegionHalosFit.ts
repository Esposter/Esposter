import type { RunFitEntry } from "#src/models/genshinAssets/fit/RunFitEntry";
import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { Halo, HaloGroup } from "genshin-engine";
import type { LoftsRecord } from "genshin-world";

import { computeHaloColor } from "#src/services/genshinAssets/fit/computeHaloColor";
import { createMeshFamilyCheck } from "#src/services/genshinAssets/fit/createMeshFamilyCheck";
import { readRunRecord } from "#src/services/genshinAssets/fit/readRunRecord";
import { readWitnessLayout } from "#src/services/genshinAssets/fit/readWitnessLayout";
import { roundPlacement } from "#src/services/genshinAssets/fit/roundPlacement";
import { toHaloMaterial } from "#src/services/genshinAssets/fit/toHaloMaterial";
import { toLitPlaces } from "#src/services/genshinAssets/fit/toLitPlaces";
import { takeOne } from "@esposter/shared";
import { GameDataset, HALO_MESH_REGEX } from "genshin-world/definitions";

const checkIsHaloMesh = createMeshFamilyCheck(HALO_MESH_REGEX);
// A region's halos fit, published as the region's own record, `regions/<region>/halos`: every glow disc its witness
// Places, by the material that draws it, once where two streams place the same. The game holds each disc's colour in
// Tables the install does not, so it takes that of the lit parts it hangs round, read from the region's lofts: those
// Fitted before it in the same run, or the published ones where the run fits none
export const createRegionHalosFit =
  (region: DerivedAssetComponent): RunFitEntry[1] =>
  async (_options, fittedObjects) => {
    const [{ materials, placements }, lofts] = await Promise.all([
      readWitnessLayout(region),
      readRunRecord<LoftsRecord>(`${GameDataset.Regions}/${region}/lofts`, fittedObjects),
    ]);
    const litPlaces = toLitPlaces(lofts);
    const discs = placements.filter(({ mesh }) => checkIsHaloMesh(mesh));
    const haloGroups = Array.from(
      Map.groupBy(discs, ({ materials: [name = ""] }) => name),
      ([name, places]): HaloGroup => {
        const halos = places.map((placement): Halo => {
          const place = roundPlacement(placement);
          const color = computeHaloColor(place, litPlaces);
          return { ...(color !== undefined && { color }), ...place };
        });
        const placeHaloMap = new Map(halos.map((halo) => [JSON.stringify(halo), halo]));
        return { halos: [...placeHaloMap.values()], material: toHaloMaterial(takeOne(materials, name)) };
      },
    );
    const haloCount = haloGroups.reduce((count, { halos }) => count + halos.length, 0);
    return {
      notes: [`${region} halos: ${haloCount} of ${discs.length} discs, each once, of ${haloGroups.length} kinds`],
      objects: { [`${GameDataset.Regions}/${region}/halos`]: { haloGroups } },
    };
  };
