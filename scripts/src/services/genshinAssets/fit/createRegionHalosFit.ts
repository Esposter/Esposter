import type { RunFitEntry } from "#src/models/genshinAssets/fit/RunFitEntry";
import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { Halo } from "genshin-engine";
import type { LoftsRecord } from "genshin-world";

import { readPublishedGameData } from "#src/services/gameData/readPublishedGameData";
import { computeHaloColor } from "#src/services/genshinAssets/fit/computeHaloColor";
import { createMeshFamilyCheck } from "#src/services/genshinAssets/fit/createMeshFamilyCheck";
import { readWitnessLayout } from "#src/services/genshinAssets/fit/readWitnessLayout";
import { roundPlacement } from "#src/services/genshinAssets/fit/roundPlacement";
import { toLitPlaces } from "#src/services/genshinAssets/fit/toLitPlaces";
import { takeOne } from "@esposter/shared";
import { GameDataset, HALO_MESH_REGEX } from "genshin-world/definitions";

const FACING_KEYWORD = "ENABLE_FACE_CAMERA_ON";
// A disc whose material hides it past a distance, as the one over the palace, seen only from the city's streets
const FAR_FADE_PROPERTY = "_AlphaFadeDistanceTwoWayToggle";
const checkIsHaloMesh = createMeshFamilyCheck(HALO_MESH_REGEX);
// A region's halos fit, published as the region's own record, `regions/<region>/halos`: every glow disc its witness
// Places, once where two streams place the same. The game holds each disc's colour in tables the install does not, so
// It takes that of the lit parts it hangs round, read from the region's lofts: those fitted before it in the same run,
// Or the published ones where the run fits none
export const createRegionHalosFit =
  (region: DerivedAssetComponent): RunFitEntry[1] =>
  async (_options, fittedObjects) => {
    const loftsKey = `${GameDataset.Regions}/${region}/lofts`;
    /* oxlint-disable-next-line typescript/no-unsafe-type-assertion -- limit: a build's records are unknown by key, and
       the lofts fit alone returns this one */
    const fittedLofts = fittedObjects?.[loftsKey] as LoftsRecord | undefined;
    const [{ materials, placements }, lofts] = await Promise.all([
      readWitnessLayout(region),
      fittedLofts ?? readPublishedGameData<LoftsRecord>(loftsKey),
    ]);
    const litPlaces = toLitPlaces(lofts);
    const discs = placements.filter(({ mesh }) => checkIsHaloMesh(mesh));
    const halos = discs.flatMap(({ materials: [name = ""], ...placement }): Halo[] => {
      const { floats, keywords } = takeOne(materials, name);
      if (floats[FAR_FADE_PROPERTY]) return [];
      const place = roundPlacement(placement);
      const color = computeHaloColor(place, litPlaces);
      return [
        {
          ...(color !== undefined && { color }),
          ...(keywords.includes(FACING_KEYWORD) && { isFacing: true }),
          ...place,
        },
      ];
    });
    const placeHaloMap = new Map(halos.map((halo) => [JSON.stringify(halo), halo]));
    return {
      notes: [`${region} halos: ${placeHaloMap.size} of ${discs.length} discs, each once`],
      objects: { [`${GameDataset.Regions}/${region}/halos`]: { halos: [...placeHaloMap.values()] } },
    };
  };
