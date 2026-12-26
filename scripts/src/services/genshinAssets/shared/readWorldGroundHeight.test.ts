import { readWorldGroundHeight } from "#src/services/genshinAssets/shared/readWorldGroundHeight";
import { TerrainFeatureKind } from "genshin-engine";
import { describe, expect, test, vi } from "vitest";

const { lockObjects, records } = vi.hoisted(() => ({
  lockObjects: {
    "ground/liyue": { bytes: 0, extension: ".json", scope: "ground/liyue", sha256: "a" },
    "ground/mondstadt": { bytes: 0, extension: ".json", scope: "ground/mondstadt", sha256: "b" },
    "ground/windrise": { bytes: 0, extension: ".json", scope: "ground/windrise", sha256: "c" },
  },
  records: {} as Record<string, object>,
}));
let readKeys: string[] = [];

vi.mock(import("#src/services/gameData/readGameDataLock"), () => ({
  readGameDataLock: () => Promise.resolve({ indexes: {}, objects: lockObjects }),
}));

vi.mock(import("#src/services/gameData/readPublishedGameData"), () => ({
  readPublishedGameData: <T>(key: string): Promise<T> => {
    readKeys.push(key);
    return Promise.resolve(records[key] as T);
  },
}));

vi.mock(import("#src/services/genshinAssets/shared/readCatalogueRegions"), () => ({
  readCatalogueRegions: () => Promise.resolve([]),
}));

const plateau = ({ x, z }: { x: number; z: number }, height: number) => ({
  falloff: 6,
  height,
  kind: TerrainFeatureKind.Plateau,
  radius: 60,
  x,
  z,
});

describe(readWorldGroundHeight, () => {
  const WINDRISE_BASE = 10;
  const LIYUE_HEIGHT = 5;
  const MONDSTADT_HEIGHT = 40;
  const LIYUE_PLACE = { x: 100, z: 0 };
  const MONDSTADT_PLACE = { x: -100, z: 0 };

  test("lays every region's ground over Windrise's base", async () => {
    expect.hasAssertions();

    records["ground/windrise"] = { base: WINDRISE_BASE, features: [], hills: [] };
    records["ground/liyue"] = { base: 0, features: [plateau(LIYUE_PLACE, LIYUE_HEIGHT)], hills: [] };
    records["ground/mondstadt"] = { base: 0, features: [plateau(MONDSTADT_PLACE, MONDSTADT_HEIGHT)], hills: [] };
    readKeys = [];

    const getHeight = await readWorldGroundHeight();

    expect(readKeys.toSorted()).toStrictEqual(["ground/liyue", "ground/mondstadt", "ground/windrise"]);
    expect(getHeight(LIYUE_PLACE.x, LIYUE_PLACE.z)).toBeCloseTo(WINDRISE_BASE + LIYUE_HEIGHT);
    expect(getHeight(MONDSTADT_PLACE.x, MONDSTADT_PLACE.z)).toBeCloseTo(WINDRISE_BASE + MONDSTADT_HEIGHT);
  });
});
