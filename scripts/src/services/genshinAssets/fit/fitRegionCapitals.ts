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
import { readWorldBaseGrounds } from "#src/services/genshinAssets/shared/readWorldBaseGrounds";
import { readWorldRecordToRewrite } from "#src/services/genshinAssets/shared/readWorldRecord";
import { writeRegionData } from "#src/services/genshinAssets/shared/writeRegionData";
import { writeWorldDataUnlessCurrent } from "#src/services/genshinAssets/shared/writeWorldDataUnlessCurrent";
import { computeWaypointsPlace } from "#src/services/genshinAssets/world/computeWaypointsPlace";
import { readCapitalWaypoints } from "#src/services/genshinAssets/world/readCapitalWaypoints";
import { readWorldOrigin } from "#src/services/genshinAssets/world/readWorldOrigin";
import { computeUpperMedian } from "#src/services/recreation/statistics/computeUpperMedian";
import { WORLD_DATA_DIRECTORY } from "#src/services/shared/constants";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { GameDataset, RegionId } from "genshin-world/definitions";
import { existsSync } from "node:fs";
import { join } from "node:path";

// A region's first plateau, the ground's first feature, centred on the capital and raised to the height given. Only a
// Ground the file holds and no fit has drawn is rewritten, and any other region returns no build
const writeCapitalGround = async (
  region: string,
  position: GroundPoint,
  height: number,
  isDryRun: boolean,
): Promise<GameDataBuild> => {
  const groundFile = join(region, "ground.json");
  if (!existsSync(join(WORLD_DATA_DIRECTORY, groundFile)) || (await checkIsRegionGroundFitted(region)))
    return { notes: [], objects: {} };
  const regionGround = parseMachineJson<RegionGround>(await readWorldRecordToRewrite(groundFile));
  const features = regionGround.features.map((feature, index) =>
    index === 0 ? { ...feature, height, ...position } : feature,
  );
  const ground = { ...regionGround, features };
  return {
    notes: [await writeWorldDataUnlessCurrent(groundFile, ground, { isDryRun })],
    objects: { [`${GameDataset.Ground}/${region}`]: ground },
  };
};
// Each region's first landmark stood at its capital, round the world's origin at the oak's foot: the median place of
// The capital's waypoints (`readCapitalWaypoints`). Where the region's ground is its own file and no fit has drawn it,
// Its first plateau, the capital's, is centred there and raised to the waypoints' median height over the world's base;
// A fitted ground already stands the capital at its height, so only the landmark is written. Every other field stays
// The files', the landmark's turn and the plateau's reach among them. A capital the region's lofts draw has no landmark
// To stand. Both files stay written, as the sources people edit, and each ground rewritten is also its record
// `ground/<region>`, with the paths written as the notes
export const fitRegionCapitals = async ({ isDryRun }: DryRunOptions): Promise<GameDataBuild> => {
  const { objects } = await readGameDataLock();
  const [[originX, originY, originZ], [{ base }], capitalWaypoints] = await Promise.all([
    readWorldOrigin(DerivedAssetComponent.Windrise),
    readWorldBaseGrounds(Object.keys(objects)),
    readCapitalWaypoints(Object.values(RegionId)),
  ]);
  return mergeGameDataBuilds(
    await Promise.all(
      Array.from(capitalWaypoints, async ([region, waypoints]) => {
        const { landmarkId } = RegionCapitalMap[region];
        if (!landmarkId) return { notes: [], objects: {} };
        const regionFile = join(GameDataset.Regions, `${region}.json`);
        const regionData = parseMachineJson<{ landmarks: { id: string; kind: string }[] }>(
          await readWorldRecordToRewrite(regionFile),
        );
        if (!regionData.landmarks.some(({ id }) => id === landmarkId))
          throw new InvalidOperationError(Operation.Read, regionFile, `has no landmark ${landmarkId}`);
        const place = computeWaypointsPlace(waypoints);
        const position: GroundPoint = { x: roundFitted(place.x - originX), z: roundFitted(originZ - place.z) };
        const height = roundFitted(computeUpperMedian(waypoints.map((waypoint) => waypoint.height)) - originY - base);
        const landmarks = regionData.landmarks.map((landmark) =>
          landmark.id === landmarkId ? { ...landmark, position } : landmark,
        );
        const landmarkPath = await writeRegionData(regionFile, { ...regionData, landmarks }, { isDryRun });
        const ground = await writeCapitalGround(region, position, height, isDryRun);
        return { notes: [landmarkPath, ...ground.notes], objects: ground.objects };
      }),
    ),
  );
};
