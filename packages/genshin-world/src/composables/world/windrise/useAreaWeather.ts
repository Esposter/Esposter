import type { CameraArea } from "#src/composables/world/windrise/useCameraArea";
import type { CatalogueArea } from "#src/models/world/CatalogueArea";

import { ChillLevel } from "#src/models/snezhnaya/ChillLevel";
import { AREA_WEATHER_CHANGE_SECONDS, WORLD_RANDOM_SEED } from "#src/services/constants";
import { SNEZHNAYA_CHILL_LEVEL_MAP } from "#src/services/snezhnaya/constants";
import { computeShownAreaWeather } from "#src/services/world/computeShownAreaWeather";
import { getAreaWeathers } from "#src/services/world/getAreaWeathers";
import { getNextAreaWeather } from "#src/services/world/getNextAreaWeather";
import { createSeededRandom, WeatherKind } from "genshin-engine";
import { computed, shallowRef } from "vue";
import { useSceneFrame } from "vue-threejs-headless";

// The weather of the area the camera stands in, its own first one, as the game draws only the weather where the
// Player stands, and clear where no drawn outline holds the camera or where it stands in one of the area's cities. An
// Area with several weathers turns to the next of them in turn each AREA_WEATHER_CHANGE_SECONDS, drawn by the game's
// Chain among them, and a special climate with one holds it. The turn goes on while the camera is in a city, so leaving
// It finds the area's weather as it has turned
export const useAreaWeather = ({ area, isInCity, regionId }: CameraArea, getIsStormRestored: () => boolean) => {
  const areaWeather = shallowRef<WeatherKind>(WeatherKind.Clear);
  let checkedArea: CatalogueArea | undefined;
  let checkedWeathers: WeatherKind[] = [];
  let checkedIsStormRestored = false;
  let secondsInWeather = 0;
  const random = createSeededRandom(WORLD_RANDOM_SEED);
  // After the camera's area is checked. The storm stays lifted until the Time screen's weather control restores it, and
  // A change to the control reshapes the weathers of the area the camera stands in at once, as entering an area does
  useSceneFrame(({ delta }) => {
    const isStormRestored = getIsStormRestored();
    if (area.value !== checkedArea || isStormRestored !== checkedIsStormRestored) {
      checkedArea = area.value;
      checkedIsStormRestored = isStormRestored;
      checkedWeathers = checkedArea ? getAreaWeathers(checkedArea.weathers, regionId.value, isStormRestored) : [];
      secondsInWeather = 0;
      areaWeather.value = checkedWeathers[0] ?? WeatherKind.Clear;
    }

    if (checkedWeathers.length < 2) return;
    secondsInWeather += delta;
    if (secondsInWeather < AREA_WEATHER_CHANGE_SECONDS) return;
    secondsInWeather = 0;
    areaWeather.value = getNextAreaWeather(areaWeather.value, checkedWeathers, random);
  });

  return {
    areaChillLevel: computed(() => (area.value && SNEZHNAYA_CHILL_LEVEL_MAP[area.value.id]) ?? ChillLevel.Cold),
    areaWeather: computed(() => computeShownAreaWeather(areaWeather.value, isInCity.value)),
  };
};
