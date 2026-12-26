import type { ExcelDungeonEntryRow } from "#src/models/genshinAssets/domains/ExcelDungeonEntryRow";
import type { RegionDataFile } from "#src/models/genshinAssets/residents/RegionDataFile";
import type { DumpedScenePoint } from "#src/models/genshinAssets/world/DumpedScenePoint";
import type { DomainEntranceLandmark } from "genshin-world";

import { readDomainEntrancePoints } from "#src/services/genshinAssets/domains/readDomainEntrancePoints";
import { writeDomainEntrances } from "#src/services/genshinAssets/domains/writeDomainEntrances";
import { readFittedRegions } from "#src/services/genshinAssets/residents/readFittedRegions";
import { OPEN_WORLD_SCENE_ID } from "#src/services/genshinAssets/shared/constants";
import { readCatalogueAreaPlaceMap } from "#src/services/genshinAssets/shared/readCatalogueAreaPlaceMap";
import { readFloorOffset } from "#src/services/genshinAssets/shared/readFloorOffset";
import { readWorldGroundHeight } from "#src/services/genshinAssets/shared/readWorldGroundHeight";
import { writeRegionData } from "#src/services/genshinAssets/shared/writeRegionData";
import { readExcelTable } from "#src/services/genshinText/readExcelTable";
import { GameTextKey } from "genshin-text";
import { DomainKind, LandmarkKind, LandmarkModelId, RegionId } from "genshin-world/definitions";
import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/genshinAssets/shared/readCatalogueAreaPlaceMap"));
vi.mock(import("#src/services/genshinAssets/domains/readDomainEntrancePoints"));
vi.mock(import("#src/services/genshinAssets/residents/readFittedRegions"));
vi.mock(import("#src/services/genshinAssets/shared/readFloorOffset"));
vi.mock(import("#src/services/genshinAssets/shared/readWorldGroundHeight"));
vi.mock(import("#src/services/genshinAssets/shared/writeRegionData"));
vi.mock(import("#src/services/genshinText/readExcelTable"));

describe(writeDomainEntrances, () => {
  // Ridge Watch's entry and its scene point as the dump holds them, the point in the game's Bishui Plain, area 5
  const entry: ExcelDungeonEntryRow = {
    cooldownTipsDungeonId: [],
    descriptionCycleRewardList: [],
    dungeonEntryId: 282,
    id: 13,
    sceneId: OPEN_WORLD_SCENE_ID,
    type: "DUNGEN_ENTRY_TYPE_RELIQUARY",
  };
  const point: DumpedScenePoint = {
    $type: "Point",
    areaId: 5,
    gadgetId: 70120001,
    pos: { x: 1470, y: 244, z: -320 },
    titleTextID: GameTextKey.DomainTitle,
    tranPos: { x: 1473.9225, y: 243.6, z: -321.23572 },
    tranRot: { y: 270 },
  };
  const entrance: DomainEntranceLandmark = {
    areaId: "bishui-plain",
    arrival: { heightOffset: 243.6, position: { x: 1473.92, z: 321.24 }, rotation: 1.5708 },
    domainKind: DomainKind.Blessing,
    entryId: 13,
    heightOffset: 244,
    id: "domain-entrance-13",
    kind: LandmarkKind.DomainEntrance,
    modelId: LandmarkModelId.DomainDoor,
    position: { x: 1470, z: 320 },
    rotation: 0,
    titleTextKey: GameTextKey.DomainTitle,
  };
  const mondstadt: RegionDataFile = {
    landmarks: [{ areaId: "starfell-valley", id: "mondstadt-city", position: { x: 0, z: 0 } }],
  };
  const liyue: RegionDataFile = { landmarks: [] };
  const mondstadtFile = { data: mondstadt, file: "regions/mondstadt.json", region: RegionId.Mondstadt };
  const liyueFile = { data: liyue, file: "regions/liyue.json", region: RegionId.Liyue };
  // The official map point nearest the entrance is Mondstadt's, as it is in the game's fit
  const regionMapPoints = [{ position: { x: 1473.92, z: -321.24 }, region: RegionId.Mondstadt }];

  beforeEach(() => {
    vi.mocked(readFittedRegions).mockResolvedValue({
      origin: [0, 0, 0],
      points: [],
      regionFiles: [mondstadtFile, liyueFile],
      regionFits: [],
      regionMapPoints,
      transform: { mirrored: false, offset: { x: 0, z: 0 }, scale: 1, turn: 0 },
    });
    vi.mocked(readFloorOffset).mockResolvedValue((height) => height);
    vi.mocked(readWorldGroundHeight).mockResolvedValue(() => 0);
    vi.mocked(readDomainEntrancePoints).mockResolvedValue({ "282": point });
    vi.mocked(readCatalogueAreaPlaceMap).mockResolvedValue(
      new Map([[5, { areaId: "bishui-plain", region: RegionId.Liyue }]]),
    );
    vi.mocked(readExcelTable).mockReturnValue([entry]);
    vi.mocked(writeRegionData).mockResolvedValue("");
  });

  test("an entrance in Bishui Plain is filed under Liyue's region and its own area, though the nearest official map point is Mondstadt's", async () => {
    expect.hasAssertions();

    await writeDomainEntrances({ isDryRun: false });

    expect(writeRegionData).toHaveBeenCalledWith("regions/liyue.json", { landmarks: [entrance] }, { isDryRun: false });
  });

  test("an entrance in a region the fit did not place is counted and left out", async () => {
    expect.hasAssertions();

    vi.mocked(readFittedRegions).mockResolvedValueOnce({
      origin: [0, 0, 0],
      points: [],
      regionFiles: [mondstadtFile],
      regionFits: [],
      regionMapPoints,
      transform: { mirrored: false, offset: { x: 0, z: 0 }, scale: 1, turn: 0 },
    });

    const report = await writeDomainEntrances({ isDryRun: false });

    expect(writeRegionData).toHaveBeenCalledExactlyOnceWith(mondstadtFile.file, mondstadt, { isDryRun: false });
    expect(report).toStrictEqual(
      [
        "mondstadt: 0 domain entrances",
        "0 of 1 domain entrances placed, 0 with no transport point, 1 in no fitted region",
      ].join("\n"),
    );
  });
});
