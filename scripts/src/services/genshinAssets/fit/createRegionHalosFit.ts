import type { RunFitEntry } from "#src/models/genshinAssets/fit/RunFitEntry";
import type { Texture } from "#src/models/genshinAssets/fit/Texture";
import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { Halo, HaloGroup } from "genshin-engine";

import { GlowShaderProperty } from "#src/models/genshinAssets/fit/GlowShaderProperty";
import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { createMeshFamilyCheck } from "#src/services/genshinAssets/fit/createMeshFamilyCheck";
import { readOptionalTexture } from "#src/services/genshinAssets/fit/readOptionalTexture";
import { readWitnessLayout } from "#src/services/genshinAssets/fit/readWitnessLayout";
import { roundPlacement } from "#src/services/genshinAssets/fit/roundPlacement";
import { toHaloLight } from "#src/services/genshinAssets/fit/toHaloLight";
import { toHaloMaterial } from "#src/services/genshinAssets/fit/toHaloMaterial";
import { getComponentDirectory } from "#src/services/genshinAssets/shared/getComponentDirectory";
import { getOrCreate, takeOne } from "@esposter/shared";
import { GameDataset, HALO_MESH_REGEX } from "genshin-world/definitions";
import { join } from "node:path";

const checkIsHaloMesh = createMeshFamilyCheck(HALO_MESH_REGEX);
// A region's halos fit, published as the region's own record, `regions/<region>/halos`: every glow disc and ray its
// Witness places, each with the light the game sets for it, by the kind it is drawn as, once where two streams place
// The same
export const createRegionHalosFit =
  (region: DerivedAssetComponent): RunFitEntry[1] =>
  async () => {
    const { materials, placements } = await readWitnessLayout(region);
    const textureDirectory = join(getComponentDirectory(region).assets, AssetType.Texture2D);
    // Many halos run through one ramp, so each is read once
    const nameRampMap = new Map<string, Promise<Texture | undefined>>();
    const halos = await Promise.all(
      placements
        .filter(({ mesh }) => checkIsHaloMesh(mesh))
        .map(async (placement) => {
          const material = takeOne(materials, takeOne(placement.materials));
          const ramp = material.textures[GlowShaderProperty.DayRamp];
          const dayRamp =
            ramp &&
            (await getOrCreate(nameRampMap, ramp.name, () =>
              readOptionalTexture(join(textureDirectory, `${ramp.name}.png`)),
            ));
          const halo: Halo = { ...toHaloLight(material, dayRamp), ...roundPlacement(placement) };
          return { halo, material: toHaloMaterial(material) };
        }),
    );
    const haloGroups = Array.from(
      Map.groupBy(halos, ({ material }) => JSON.stringify(material)).values(),
      (kindHalos): HaloGroup => {
        const placeHaloMap = new Map(kindHalos.map(({ halo }) => [JSON.stringify(halo), halo]));
        return { halos: [...placeHaloMap.values()], material: takeOne(kindHalos).material };
      },
    );
    const haloCount = haloGroups.reduce((count, haloGroup) => count + haloGroup.halos.length, 0);
    return {
      notes: [`${region} halos: ${haloCount} of ${halos.length}, each once, of ${haloGroups.length} kinds`],
      objects: { [`${GameDataset.Regions}/${region}/halos`]: { haloGroups } },
    };
  };
