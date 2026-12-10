import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { readCatalogue } from "#src/services/world/readCatalogue";
import { WeatherKind } from "genshin-engine";
import { describe, expect, test } from "vitest";

const catalogue = await readCatalogue(GAME_DATA_LOCAL_BASE_URL);

describe("Sumeru's desert", () => {
  test("No rain falls in the desert", () => {
    expect.hasAssertions();

    const DESERT_SUBREGIONS = ["Girdle of the Sands", "Great Red Sand"];
    const sumeru = catalogue.regions.find(({ id }) => id === "sumeru");
    const desertAreas = (sumeru?.areas ?? []).filter(({ subregion }) => DESERT_SUBREGIONS.includes(subregion));

    expect(desertAreas).not.toHaveLength(0);
    expect(desertAreas.filter(({ weathers }) => weathers.includes(WeatherKind.Rain))).toStrictEqual([]);
  });
});
