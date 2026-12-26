import type { CatalogueArea } from "#src/models/world/CatalogueArea";
import type { WaypointLandmark } from "#src/models/world/WaypointLandmark";

import { DevUnlockKind } from "#src/models/dev/DevUnlockKind";
import { RegionId } from "#src/models/shared/RegionId";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { LandmarkModelId } from "#src/models/world/LandmarkModelId";
import { WorldLayer } from "#src/models/world/WorldLayer";
import { unlockLandmark } from "#src/services/dev/commands/unlockLandmark";
import { EMPTY_GENSHIN_SAVE } from "#src/services/save/constants";
import { WeatherKind } from "genshin-engine";
import { describe, expect, test } from "vitest";

describe(unlockLandmark, () => {
  const AREA_ID = "windrise";
  const AREA_NAME = "Windrise";
  const MONDSTADT_NAME = "Mondstadt";
  const UNKNOWN_NAME = "Zzz";
  const WAYPOINT_ID = "id";
  const STATUE_LANDMARK_IDS = ["mondstadt-seven-statue-4", "mondstadt-seven-statue-5"];
  const area: CatalogueArea = {
    id: AREA_ID,
    layer: WorldLayer.Surface,
    name: AREA_NAME,
    outline: [],
    subareas: [],
    subregion: "",
    weathers: [WeatherKind.Clear],
  };
  const waypoint: WaypointLandmark = {
    areaId: AREA_ID,
    arrival: { heightOffset: 0, position: { x: 0, z: 0 }, rotation: 0 },
    heightOffset: 0,
    id: WAYPOINT_ID,
    kind: LandmarkKind.TeleportWaypoint,
    modelId: LandmarkModelId.Waypoint,
    position: { x: 0, z: 0 },
    rotation: 0,
  };
  const tables = {
    catalogue: { regions: [{ areas: [area], id: RegionId.Mondstadt, name: MONDSTADT_NAME }] },
    unlockableLandmarks: [
      waypoint,
      ...STATUE_LANDMARK_IDS.map((id) => ({ ...waypoint, id, kind: LandmarkKind.StatueOfTheSeven })),
    ],
  };

  test("each writes the same save field the game's own act writes", () => {
    expect.hasAssertions();

    expect(unlockLandmark(EMPTY_GENSHIN_SAVE, { kind: DevUnlockKind.Waypoint, name: AREA_NAME }, tables)).toStrictEqual(
      { ok: true, save: { ...EMPTY_GENSHIN_SAVE, unlockedLandmarks: [WAYPOINT_ID] }, value: AREA_NAME },
    );
    expect(
      unlockLandmark(EMPTY_GENSHIN_SAVE, { kind: DevUnlockKind.Region, name: MONDSTADT_NAME }, tables),
    ).toStrictEqual({
      ok: true,
      save: { ...EMPTY_GENSHIN_SAVE, unlockedLandmarks: STATUE_LANDMARK_IDS },
      value: MONDSTADT_NAME,
    });
  });

  test("a name no waypoint or region holds answers its error and writes no save", () => {
    expect.hasAssertions();

    expect(
      unlockLandmark(EMPTY_GENSHIN_SAVE, { kind: DevUnlockKind.Waypoint, name: UNKNOWN_NAME }, tables),
    ).toStrictEqual({ error: `unknown waypoint ${UNKNOWN_NAME}`, ok: false });
  });
});
