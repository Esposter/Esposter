import type { SimilarityTransform } from "#src/models/genshinAssets/points/SimilarityTransform";
import type { ScenePlace } from "#src/models/genshinAssets/world/ScenePlace";
import type { CatalogueArea } from "genshin-world";

import { fitRegionWaypoints } from "#src/services/genshinAssets/fit/fitRegionWaypoints";
import {
  GROUND_LAYER,
  INTERACTIVE_MAP_FIT_BAR,
  INTERACTIVE_MAP_STATUE_LABEL_ID,
  INTERACTIVE_MAP_WAYPOINT_LABEL_ID,
} from "#src/services/genshinAssets/points/constants";
import { InteractiveMapRegionMap } from "#src/services/genshinAssets/points/InteractiveMapRegionMap";
import { readFittedRegions } from "#src/services/genshinAssets/residents/readFittedRegions";
import { readCatalogueRegions } from "#src/services/genshinAssets/shared/readCatalogueRegions";
import { readFloorOffset } from "#src/services/genshinAssets/shared/readFloorOffset";
import { readWorldGroundHeight } from "#src/services/genshinAssets/shared/readWorldGroundHeight";
import { readWorldRecordToRewrite } from "#src/services/genshinAssets/shared/readWorldRecord";
import { writeRegionData } from "#src/services/genshinAssets/shared/writeRegionData";
import { readSceneTransportPoints } from "#src/services/genshinAssets/world/readSceneTransportPoints";
import { LandmarkKind, RegionId, RegionIds, WorldLayer } from "genshin-world/definitions";
import { join } from "node:path";
import { assert, beforeEach, describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/genshinAssets/residents/readFittedRegions"));
vi.mock(import("#src/services/genshinAssets/shared/readCatalogueRegions"));
vi.mock(import("#src/services/genshinAssets/shared/readFloorOffset"));
vi.mock(import("#src/services/genshinAssets/shared/readWorldGroundHeight"));
vi.mock(import("#src/services/genshinAssets/shared/readWorldRecord"));
vi.mock(import("#src/services/genshinAssets/shared/writeRegionData"));
vi.mock(import("#src/services/genshinAssets/world/readSceneTransportPoints"));

// The ids of the landmarks the run wrote into a region's data
const readWrittenIds = (region: RegionId): string[] => {
  const file = join("regions", `${region}.json`);
  const call = vi.mocked(writeRegionData).mock.calls.find(([writtenFile]) => writtenFile === file);
  assert.exists(call);
  const [, data] = call;
  return (data.landmarks as { id: string }[]).map(({ id }) => id);
};

describe(fitRegionWaypoints, () => {
  const IDENTITY_TRANSFORM: SimilarityTransform = { mirrored: false, offset: { x: 0, z: 0 }, scale: 1, turn: 0 };
  const PLACE: ScenePlace = { height: 0, position: { x: 0, z: 0 }, turnDegrees: 0 };
  const POINT_ID = "1";
  const AREA: CatalogueArea = {
    id: "a",
    layer: WorldLayer.Surface,
    name: "",
    outline: [],
    subareas: [],
    subregion: "",
    weathers: [],
  };
  const WAYPOINT_GADGET_ID = 70110002;
  // One place each region's map marks as a waypoint and as a statue, where the one transport point of the scene stands
  const points = Array.from(RegionIds, (region) => InteractiveMapRegionMap[region].areaId).flatMap((area_id) =>
    [INTERACTIVE_MAP_WAYPOINT_LABEL_ID, INTERACTIVE_MAP_STATUE_LABEL_ID].map((label_id) => ({
      area_id,
      id: 0,
      label_id,
      x_pos: 0,
      y_pos: 0,
      z_level: GROUND_LAYER,
    })),
  );
  const setUpFit = (residual: number, landmarks: { id: string; kind: string }[] = []) => {
    vi.mocked(readFittedRegions).mockResolvedValue({
      origin: [0, 0, 0],
      points,
      regionFiles: [],
      regionFits: Array.from(RegionIds, (region) => ({
        matched: 1,
        oculusCount: 0,
        oculusWikiCount: 0,
        region,
        residual,
      })),
      regionMapPoints: [],
      transform: IDENTITY_TRANSFORM,
    });
    vi.mocked(readWorldRecordToRewrite).mockResolvedValue(JSON.stringify({ landmarks }));
  };

  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(readCatalogueRegions).mockResolvedValue(Array.from(RegionIds, (id) => ({ areas: [AREA], id, name: "" })));
    vi.mocked(readFloorOffset).mockResolvedValue(() => 0);
    vi.mocked(readWorldGroundHeight).mockResolvedValue(() => 0);
    vi.mocked(readSceneTransportPoints).mockResolvedValue([
      { ...PLACE, gadgetId: WAYPOINT_GADGET_ID, id: POINT_ID, stand: PLACE },
    ]);
  });

  test("every region is given its waypoints and its own kind of statue", async () => {
    expect.hasAssertions();

    setUpFit(0);
    await fitRegionWaypoints({ isDryRun: false });

    expect(Array.from(RegionIds, (region) => readWrittenIds(region).toSorted())).toStrictEqual(
      Array.from(RegionIds, (region) => [
        `${region}-${region === RegionId.NodKrai ? "new-moon-statue" : "seven-statue"}-${POINT_ID}`,
        `${region}-waypoint-${POINT_ID}`,
      ]),
    );
  });

  test("a region whose map fit is over its bar has no waypoints", async () => {
    expect.hasAssertions();

    setUpFit(INTERACTIVE_MAP_FIT_BAR + 1, [
      { id: "liyue-waypoint-2", kind: LandmarkKind.TeleportWaypoint },
      { id: "a", kind: LandmarkKind.Building },
    ]);
    await fitRegionWaypoints({ isDryRun: false });

    expect(readWrittenIds(RegionId.Liyue)).toStrictEqual(["a"]);
  });

  test("a statue its prefab places is left where it stands", async () => {
    expect.hasAssertions();

    setUpFit(INTERACTIVE_MAP_FIT_BAR + 1, [{ id: "mondstadt-seven-statue-4", kind: LandmarkKind.StatueOfTheSeven }]);
    await fitRegionWaypoints({ isDryRun: false });

    expect(readWrittenIds(RegionId.Mondstadt)).toStrictEqual(["mondstadt-seven-statue-4"]);
  });
});
