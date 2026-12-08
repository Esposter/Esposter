import { ChillLevel } from "#src/models/snezhnaya/ChillLevel";
import { getChillWeatherSettings } from "#src/services/snezhnaya/getChillWeatherSettings";
import { WEATHER_SETTINGS_MAP, WeatherKind } from "genshin-engine";
import { describe, expect, test } from "vitest";

describe(getChillWeatherSettings, () => {
  test("a colder area has denser fog and heavier snowfall", () => {
    expect.hasAssertions();

    const milder = getChillWeatherSettings(WeatherKind.Snow, ChillLevel.Frigid);
    const colder = getChillWeatherSettings(WeatherKind.Snow, ChillLevel.Subzero);

    expect(colder.fogDensity).toBeGreaterThan(milder.fogDensity);
    expect(colder.precipitation?.density ?? 0).toBeGreaterThan(milder.precipitation?.density ?? 0);
  });

  test("a milder area has regular snow weather", () => {
    expect.hasAssertions();

    expect(getChillWeatherSettings(WeatherKind.Snow, ChillLevel.Cold)).toStrictEqual(
      WEATHER_SETTINGS_MAP[WeatherKind.Snow],
    );
  });

  test("a clear sky is not thickened at any chill level", () => {
    expect.hasAssertions();

    expect(getChillWeatherSettings(WeatherKind.Clear, ChillLevel.Subzero)).toStrictEqual(
      WEATHER_SETTINGS_MAP[WeatherKind.Clear],
    );
  });
});
