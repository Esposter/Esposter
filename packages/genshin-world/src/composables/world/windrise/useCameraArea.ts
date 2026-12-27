import type { RegionId } from "#src/models/shared/RegionId";
import type { Catalogue } from "#src/models/world/Catalogue";
import type { CatalogueArea } from "#src/models/world/CatalogueArea";
import type { Vector3 } from "three";
import type { ShallowRef } from "vue";

import { findAreaAt } from "#src/services/map/findAreaAt";
import { checkIsInCity } from "#src/services/world/checkIsInCity";
import { createRecheckDueCheck } from "#src/services/world/createRecheckDueCheck";
import { findSubareaAt } from "#src/services/world/findSubareaAt";
import { shallowRef } from "vue";
import { useSceneFrame } from "vue-threejs-headless";

export interface CameraArea {
  // The area the camera stands in, and none where no drawn outline holds it
  area: Readonly<ShallowRef<CatalogueArea | undefined>>;
  // Whether the camera stands in one of the area's cities
  isInCity: Readonly<ShallowRef<boolean>>;
  // The region of the last area the camera stood in, which a stretch between outlines keeps, and empty before the first
  regionId: Readonly<ShallowRef<"" | RegionId>>;
  // The id of the area's subarea the camera stands in, and empty where no subarea's outline holds it
  subareaId: Readonly<ShallowRef<string>>;
}
// Where the camera stands on the map, which the weather and the sky are drawn by. It is rechecked only once the camera
// Has moved a stretch, as region data's reach is
export const useCameraArea = (origin: Vector3, catalogue: Catalogue): CameraArea => {
  const area = shallowRef<CatalogueArea>();
  const isInCity = shallowRef(false);
  const regionId = shallowRef<"" | RegionId>("");
  const subareaId = shallowRef("");
  const areaIdRegionIdMap = new Map(
    catalogue.regions.flatMap(({ areas, id }) => areas.map(({ id: areaId }) => [areaId, id] as const)),
  );
  const checkIsRecheckDue = createRecheckDueCheck();

  useSceneFrame(({ camera }) => {
    if (!camera) return;
    const x = camera.position.x + origin.x;
    const z = camera.position.z + origin.z;
    if (!checkIsRecheckDue(x, z)) return;
    const newArea = findAreaAt(catalogue, x, z);
    area.value = newArea;
    isInCity.value = Boolean(newArea && checkIsInCity(newArea, x, z));
    subareaId.value = findSubareaAt(newArea?.subareas ?? [], x, z)?.id ?? "";
    if (newArea) regionId.value = areaIdRegionIdMap.get(newArea.id) ?? "";
  });

  return { area, isInCity, regionId, subareaId };
};
