import type { WorldArea } from "#src/models/genshinAssets/world/WorldArea";
import type { DryRunOptions } from "#src/models/shared/DryRunOptions";
import type { GameDataBuild } from "#src/models/shared/GameDataBuild";
import type { GroundPoint } from "genshin-engine";
import type { RegionGround } from "genshin-world";

import { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import { mergeGameDataBuilds } from "#src/services/gameData/mergeGameDataBuilds";
import { readGameDataLock } from "#src/services/gameData/readGameDataLock";
import { RegionCapitalMap } from "#src/services/genshinAssets/fit/RegionCapitalMap";
import { roundFitted } from "#src/services/genshinAssets/fit/roundFitted";
import { checkIsRegionGroundFitted } from "#src/services/genshinAssets/shared/checkIsRegionGroundFitted";
import { WORLD_AREAS_TABLE_NAME } from "#src/services/genshinAssets/shared/constants";
import { readWorldBaseGrounds } from "#src/services/genshinAssets/shared/readWorldBaseGrounds";
import { readWorldRecordToRewrite } from "#src/services/genshinAssets/shared/readWorldRecord";
import { writeRegionData } from "#src/services/genshinAssets/shared/writeRegionData";
import { writeWorldDataUnlessCurrent } from "#src/services/genshinAssets/shared/writeWorldDataUnlessCurrent";
import { readSceneTransportPoints } from "#src/services/genshinAssets/world/readSceneTransportPoints";
import { readWorldOrigin } from "#src/services/genshinAssets/world/readWorldOrigin";
import { readExcelTable } from "#src/services/genshinText/readExcelTable";
import { readTextMap } from "#src/services/genshinText/readTextMap";
import { computeUpperMedian } from "#src/services/recreation/statistics/computeUpperMedian";
import { WORLD_DATA_DIRECTORY } from "#src/services/shared/constants";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { GameLanguage } from "genshin-text";
import { GameDataset } from "genshin-world/definitions";
import { existsSync } from "node:fs";
import { join } from "node:path";

// A region's first plateau, the ground's first feature, centred on the capital and raised to the height given, or left
// At the height its file holds. Only a ground the file holds and no fit has drawn is rewritten, and any other region
// Returns no build
const writeCapitalGround = async (
  region: string,
  position: GroundPoint,
  height: number | undefined,
  isDryRun: boolean,
): Promise<GameDataBuild> => {
  const groundFile = join(region, "ground.json");
  if (!existsSync(join(WORLD_DATA_DIRECTORY, groundFile)) || (await checkIsRegionGroundFitted(region)))
    return { notes: [], objects: {} };
  const regionGround = parseMachineJson<RegionGround>(await readWorldRecordToRewrite(groundFile));
  const features = regionGround.features.map((feature, index) =>
    index === 0 ? { ...feature, height: height ?? feature.height, ...position } : feature,
  );
  const ground = { ...regionGround, features };
  return {
    notes: [await writeWorldDataUnlessCurrent(groundFile, ground, { isDryRun })],
    objects: { [`${GameDataset.Ground}/${region}`]: ground },
  };
};

// Each region's first landmark stood at its capital, round the world's origin at the oak's foot: the median place of
// The waypoints the game's area table files under the capital's areas, a waypoint being a point of the kind
// Windrise's statue is. Where the region's ground is its own file and no fit has drawn it, its first plateau, the
// Capital's, is centred there and raised to the waypoints' median height over the world's base; a fitted ground already
// Stands the capital at its height, so only the landmark is written. Every other field stays the files', the landmark's
// Turn and the plateau's reach among them. A capital with no waypoint is an error. A capital set by hand stands at the
// Place its entry sets, its plateau keeping the height its file holds. Both files stay written, as the sources people
// Edit, and each ground rewritten is also its record `ground/<region>`, with the paths written as the notes
export const fitRegionCapitals = async ({ isDryRun }: DryRunOptions): Promise<GameDataBuild> => {
  const { objects } = await readGameDataLock();
  const [transportPoints, [originX, originY, originZ], [{ base }]] = await Promise.all([
    readSceneTransportPoints(),
    readWorldOrigin(DerivedAssetComponent.Windrise),
    readWorldBaseGrounds(Object.keys(objects)),
  ]);
  const textMap = readTextMap(GameLanguage.English);
  const areas = readExcelTable<WorldArea>(WORLD_AREAS_TABLE_NAME);
  return mergeGameDataBuilds(
    await Promise.all(
      Object.entries(RegionCapitalMap).map(async ([region, capital]) => {
        const { landmarkId } = capital;
        const regionFile = join(GameDataset.Regions, `${region}.json`);
        const regionData = parseMachineJson<{ landmarks: { id: string; kind: string }[] }>(
          await readWorldRecordToRewrite(regionFile),
        );
        if (!regionData.landmarks.some(({ id }) => id === landmarkId))
          throw new InvalidOperationError(Operation.Read, regionFile, `has no landmark ${landmarkId}`);
        const writeLandmark = (position: GroundPoint) => {
          const landmarks = regionData.landmarks.map((landmark) =>
            landmark.id === landmarkId ? { ...landmark, position } : landmark,
          );
          return writeRegionData(regionFile, { ...regionData, landmarks }, { isDryRun });
        };
        // A capital the dump holds no areas for stands at the place its entry sets, and no waypoint gives its plateau
        // A height, so its plateau keeps the one its file holds
        if ("position" in capital) {
          const landmarkPath = await writeLandmark(capital.position);
          const ground = await writeCapitalGround(region, capital.position, undefined, isDryRun);
          return { notes: [landmarkPath, ...ground.notes], objects: ground.objects };
        }
        const { areaNames } = capital;
        const capitalAreaNames = new Set(areaNames);
        const areaIds = new Set(
          areas
            .filter(({ areaNameTextMapHash }) => capitalAreaNames.has(textMap.get(String(areaNameTextMapHash)) ?? ""))
            .map(({ areaID2 }) => areaID2),
        );
        const waypoints = transportPoints.filter(({ area }) => area !== undefined && areaIds.has(area));
        if (waypoints.length === 0)
          throw new InvalidOperationError(Operation.Read, landmarkId, `has no waypoint in ${areaNames.join(", ")}`);
        const position: GroundPoint = {
          x: roundFitted(computeUpperMedian(waypoints.map((waypoint) => waypoint.position.x)) - originX),
          z: roundFitted(originZ - computeUpperMedian(waypoints.map((waypoint) => waypoint.position.z))),
        };
        const height = roundFitted(computeUpperMedian(waypoints.map((waypoint) => waypoint.height)) - originY - base);
        const landmarkPath = await writeLandmark(position);
        const ground = await writeCapitalGround(region, position, height, isDryRun);
        return { notes: [landmarkPath, ...ground.notes], objects: ground.objects };
      }),
    ),
  );
};
