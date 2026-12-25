import { RegionId } from "#src/models/shared/RegionId";
import { WeatherKind } from "genshin-engine";

// The weathers an area turns through. An area whose only weather it is holds clear, and other regions keep their own
// Weathers as they are.
export const getAreaWeathers = (
  weathers: readonly WeatherKind[],
  regionId: "" | RegionId,
  isStormRestored: boolean,
): WeatherKind[] => {
  if (regionId !== RegionId.Inazuma || isStormRestored) return [...weathers];
  const liftedWeathers = weathers.filter((weather) => weather !== WeatherKind.Thunderstorm);
  return liftedWeathers.length > 0 ? liftedWeathers : [WeatherKind.Clear];
};
