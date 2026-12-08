import type { ChillLevel } from "#src/models/snezhnaya/ChillLevel";
import type { WeatherKind, WeatherSettings } from "genshin-engine";

import { CHILL_LEVEL_MULTIPLIER_MAP } from "#src/services/snezhnaya/constants";
import { PrecipitationKind, WEATHER_SETTINGS_MAP } from "genshin-engine";

// A snowfall's settings at an area's chill level: its fog and its snow thicken by the level's factor, and any other
// Weather keeps the region's own settings
export const getChillWeatherSettings = (weather: WeatherKind, chillLevel: ChillLevel): WeatherSettings => {
  const settings = WEATHER_SETTINGS_MAP[weather];
  const { precipitation } = settings;
  if (precipitation?.kind !== PrecipitationKind.Snow) return settings;
  const multiplier = CHILL_LEVEL_MULTIPLIER_MAP[chillLevel];
  return {
    ...settings,
    fogDensity: settings.fogDensity * multiplier,
    precipitation: { ...precipitation, density: precipitation.density * multiplier },
  };
};
