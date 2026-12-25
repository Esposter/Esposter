import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import snezhnaya from "#src/data/regions/snezhnaya.json";
import { regionDataSchema } from "#src/models/world/RegionData";
import { regionGroundSchema } from "#src/models/world/RegionGround";
import { gameDataLockKeys } from "#src/services/data/gameDataLockKeys";
import { readGameData } from "#src/services/data/readGameData";
import { readWindriseData } from "#src/services/windrise/readWindriseData";
import { createWorldHeight } from "#src/services/world/createWorldHeight";
import { readCatalogue } from "#src/services/world/readCatalogue";
import { selectLaidGroundKeys } from "#src/services/world/selectLaidGroundKeys";
import { toLaidGround } from "#src/services/world/toLaidGround";
import { createWaterLevelQuery, NO_WATER_LEVEL } from "genshin-engine";
import { describe, expect, test } from "vitest";

describe("regionWaters", () => {
  const AREA = "everfrozen-earth";
  // On the valley's floor under the city's railway, and in the pond beside it
  const VALLEY = { x: 7000, z: -8300 };
  const POND = { x: 7117, z: -8408 };

  test("the valley under Snezhnograd is dry", async () => {
    expect.hasAssertions();

    const [{ baseGrounds, water }, { regions }] = await Promise.all([
      readWindriseData(GAME_DATA_LOCAL_BASE_URL),
      readCatalogue(GAME_DATA_LOCAL_BASE_URL),
    ]);
    const laidGrounds = await Promise.all(
      selectLaidGroundKeys(gameDataLockKeys)
        .filter((key) => key.includes(AREA))
        .map(async (key) =>
          toLaidGround(key, await readGameData(GAME_DATA_LOCAL_BASE_URL, key, regionGroundSchema), regions),
        ),
    );
    const getHeight = createWorldHeight(baseGrounds, laidGrounds);
    const { waters } = regionDataSchema.parse(snezhnaya);
    const getWaterLevel = createWaterLevelQuery(water.level, [waters]);

    expect(getHeight(VALLEY.x, VALLEY.z)).toBeLessThan(water.level);
    expect(getWaterLevel(VALLEY.x, VALLEY.z)).toBe(NO_WATER_LEVEL);
    expect(getWaterLevel(POND.x, POND.z)).toBeGreaterThan(getHeight(POND.x, POND.z));
    expect(getWaterLevel(POND.x, POND.z)).toBeLessThan(water.level);
  });
});
