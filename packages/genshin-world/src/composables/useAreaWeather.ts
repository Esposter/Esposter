import type { Catalogue } from "#src/models/world/Catalogue";
import type { CatalogueArea } from "#src/models/world/CatalogueArea";
import type { Vector3 } from "three";

import { ChillLevel } from "#src/models/snezhnaya/ChillLevel";
import { AREA_WEATHER_CHANGE_SECONDS, WORLD_RANDOM_SEED } from "#src/services/constants";
import { findAreaAt } from "#src/services/map/findAreaAt";
import { SNEZHNAYA_CHILL_LEVEL_MAP } from "#src/services/snezhnaya/constants";
import { checkIsInCity } from "#src/services/world/checkIsInCity";
import { computeShownAreaWeather } from "#src/services/world/computeShownAreaWeather";
import { createRecheckDueCheck } from "#src/services/world/createRecheckDueCheck";
import { getAreaWeathers } from "#src/services/world/getAreaWeathers";
import { getNextAreaWeather } from "#src/services/world/getNextAreaWeather";
import { useLoop, useTres } from "@tresjs/core";
import { createSeededRandom, WeatherKind } from "genshin-engine";
import { computed, shallowRef } from "vue";

// The weather of the area the camera stands in, its own first one, as the game draws only the weather where the
// Player stands, and clear where no drawn outline holds the camera or where it stands in one of the area's cities. It
// Is rechecked only once the camera has moved a stretch, as region data's reach is. An area with several weathers turns
// To the next of them in turn each AREA_WEATHER_CHANGE_SECONDS, drawn by the game's chain among them, and a special
// Climate with one holds it. The turn goes on while the camera is in a city, so leaving it finds the area's weather as
// It has turned
export const useAreaWeather = (origin: Vector3, catalogue: Catalogue, getIsStormRestored: () => boolean) => {
  const { camera } = useTres();
  const { onBeforeRender } = useLoop();
  const areaWeather = shallowRef<WeatherKind>(WeatherKind.Clear);
  const areaChillLevel = shallowRef<ChillLevel>(ChillLevel.Cold);
  const isInCity = shallowRef(false);
  const checkIsRecheckDue = createRecheckDueCheck();
  let checkedArea: CatalogueArea | undefined;
  let checkedWeathers: WeatherKind[] = [];
  let checkedIsStormRestored = false;
  let secondsInWeather = 0;
  const random = createSeededRandom(WORLD_RANDOM_SEED);
  const areaIdRegionIdMap = new Map(
    catalogue.regions.flatMap(({ areas, id }) => areas.map((area) => [area.id, id] as const)),
  );
  // The storm stays lifted until the Time screen's weather control restores it, and a change to the control reshapes
  // The weathers of the area the camera stands in at once, not at its next recheck
  const checkWeathers = (area: CatalogueArea | undefined) => {
    checkedIsStormRestored = getIsStormRestored();
    checkedWeathers = area
      ? getAreaWeathers(area.weathers, areaIdRegionIdMap.get(area.id) ?? "", checkedIsStormRestored)
      : [];
    secondsInWeather = 0;
    areaWeather.value = checkedWeathers[0] ?? WeatherKind.Clear;
  };

  onBeforeRender(({ delta }) => {
    const activeCamera = camera.value;
    if (!activeCamera) return;
    const x = activeCamera.position.x + origin.x;
    const z = activeCamera.position.z + origin.z;
    if (checkIsRecheckDue(x, z)) {
      const area = findAreaAt(catalogue, x, z);
      isInCity.value = area !== undefined && checkIsInCity(area, x, z);
      if (area !== checkedArea) {
        checkedArea = area;
        areaChillLevel.value = (area && SNEZHNAYA_CHILL_LEVEL_MAP[area.id]) ?? ChillLevel.Cold;
        checkWeathers(area);
      }
    }
    if (getIsStormRestored() !== checkedIsStormRestored) checkWeathers(checkedArea);

    if (checkedWeathers.length < 2) return;
    secondsInWeather += delta;
    if (secondsInWeather < AREA_WEATHER_CHANGE_SECONDS) return;
    secondsInWeather = 0;
    areaWeather.value = getNextAreaWeather(areaWeather.value, checkedWeathers, random);
  });

  return { areaChillLevel, areaWeather: computed(() => computeShownAreaWeather(areaWeather.value, isInCity.value)) };
};
