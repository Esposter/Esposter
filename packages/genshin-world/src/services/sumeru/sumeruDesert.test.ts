import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { readCatalogue } from "#src/services/world/readCatalogue";
import { WeatherKind } from "genshin-engine";
import { describe, expect, test } from "vitest";

const catalogue = await readCatalogue(GAME_DATA_LOCAL_BASE_URL);

describe("sumeru's desert", () => {
  test("no rain falls in the desert", () => {
    expect.hasAssertions();

    const DESERT_SUBREGIONS = new Set(["Girdle of the Sands", "Great Red Sand"]);
    const sumeru = catalogue.regions.find(({ id }) => id === "sumeru");
    const desertAreas = (sumeru?.areas ?? []).filter(({ subregion }) => DESERT_SUBREGIONS.has(subregion));

    expect(desertAreas).not.toHaveLength(0);
    expect(desertAreas.filter(({ weathers }) => weathers.includes(WeatherKind.Rain))).toStrictEqual([]);
  });
});
