import { getNextAreaWeather } from "#src/services/world/getNextAreaWeather";
import { WeatherKind } from "genshin-engine";
import { describe, expect, test } from "vitest";

const drawTurns = (weather: WeatherKind, weathers: readonly WeatherKind[]) =>
  new Set(Array.from({ length: 1000 }, (_value, index) => getNextAreaWeather(weather, weathers, () => index / 1000)));

describe(getNextAreaWeather, () => {
  const AREA_WEATHERS = [
    WeatherKind.Clear,
    WeatherKind.Cloudy,
    WeatherKind.Eruption,
    WeatherKind.Rain,
    WeatherKind.Thunderstorm,
  ];

  test("draws clear after clear and thunderstorm at the top of the draw", () => {
    expect.hasAssertions();

    expect(getNextAreaWeather(WeatherKind.Clear, AREA_WEATHERS, () => 0)).toBe(WeatherKind.Clear);
    expect(getNextAreaWeather(WeatherKind.Clear, AREA_WEATHERS, () => 0.99)).toBe(WeatherKind.Thunderstorm);
  });

  test("rain turns to clear or cloudy at the next change where the area's weathers hold one", () => {
    expect.hasAssertions();

    expect(drawTurns(WeatherKind.Rain, AREA_WEATHERS)).toStrictEqual(
      new Set([WeatherKind.Clear, WeatherKind.Cloudy, WeatherKind.Eruption]),
    );
  });

  test("rain resumes after an eruption", () => {
    expect.hasAssertions();

    expect(drawTurns(WeatherKind.Eruption, AREA_WEATHERS)).toStrictEqual(new Set([WeatherKind.Rain]));
  });

  test("a desert turns between clear and a sandstorm", () => {
    expect.hasAssertions();

    const desertWeathers = [WeatherKind.Clear, WeatherKind.Sandstorm];

    expect(drawTurns(WeatherKind.Clear, desertWeathers)).toStrictEqual(
      new Set([WeatherKind.Clear, WeatherKind.Sandstorm]),
    );
    expect(drawTurns(WeatherKind.Sandstorm, desertWeathers)).toStrictEqual(new Set([WeatherKind.Clear]));
  });

  test("snow and mist do not turn at a change", () => {
    expect.hasAssertions();

    expect(drawTurns(WeatherKind.Snow, [WeatherKind.Snow, WeatherKind.Clear])).toStrictEqual(
      new Set([WeatherKind.Snow]),
    );
    expect(drawTurns(WeatherKind.Fog, [WeatherKind.Fog, WeatherKind.Clear])).toStrictEqual(new Set([WeatherKind.Fog]));
  });

  test("an area turns only among its own weathers", () => {
    expect.hasAssertions();

    const withoutThunderstorm = [WeatherKind.Clear, WeatherKind.Cloudy, WeatherKind.Rain];

    expect(getNextAreaWeather(WeatherKind.Clear, withoutThunderstorm, () => 0.99)).toBe(WeatherKind.Rain);
    expect(getNextAreaWeather(WeatherKind.Thunderstorm, withoutThunderstorm, () => 0.5)).toBe(WeatherKind.Cloudy);
  });
});
