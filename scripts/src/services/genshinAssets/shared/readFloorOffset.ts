import type { GroundPoint, PlacedGeometry } from "genshin-engine";
import type { BuildingLandmark, LoftsRecord, RegionPaletteMap } from "genshin-world";

import { readGameDataLock } from "#src/services/gameData/readGameDataLock";
import { readPublishedGameData } from "#src/services/gameData/readPublishedGameData";
import { roundFitted } from "#src/services/genshinAssets/fit/roundFitted";
import { readRegionData } from "#src/services/genshinAssets/shared/readRegionData";
import { createLandmarkCollider } from "genshin-engine";
import { BuildingKit, LandmarkKind, RegionIds } from "genshin-world/definitions";
import { computeJumpHeight, createBuildingParts, toPlacedLofts } from "genshin-world/worldHeight";
import { Matrix4 } from "three";

// How wide the probe that finds a floor is, in metres: thin, so it rests on what is right under the place, and as fine
// A step as its half
const PROBE_RADIUS = 0.05;
// A building's shape is the same in any colour, and only its shape is read here
const COLOURLESS_PALETTES: RegionPaletteMap = {
  [BuildingKit.Fontaine]: { awning: 0, slate: 0, stone: 0 },
  [BuildingKit.Inazuma]: { roofTile: 0, timber: 0 },
  [BuildingKit.Liyue]: { lacquer: 0, roof: 0, stone: 0 },
  [BuildingKit.Mondstadt]: { stone: 0, timber: 0 },
  [BuildingKit.Natlan]: { building: 0 },
  [BuildingKit.NodKrai]: { iron: 0 },
  [BuildingKit.Sumeru]: { terrace: 0 },
};
// How far over the world's ground a thing of the game's stands in ours: on the floor the world builds at or under the
// Game's own height, a street or a terrace, and on the ground where it builds none. The game stands much of its land on
// Rock models the world does not build yet, and a thing kept at the game's height there would hang in the air or lie
// Buried. The floors are every region's buildings and lofts, as the world draws them
export const readFloorOffset = async (
  getWorldHeight: (x: number, z: number) => number,
  originY: number,
): Promise<(height: number, place: GroundPoint) => number> => {
  const { objects } = await readGameDataLock();
  const placedGeometries = await Promise.all(
    Array.from(RegionIds, async (region): Promise<PlacedGeometry[]> => {
      const { data } = await readRegionData(region);
      const buildings = data.landmarks.filter(
        (landmark): landmark is BuildingLandmark => landmark.kind === LandmarkKind.Building,
      );
      const loftsKey = `regions/${region}/lofts`;
      const lofts = Object.hasOwn(objects, loftsKey) ? await readPublishedGameData<LoftsRecord>(loftsKey) : undefined;
      return [
        ...buildings.flatMap(({ building, heightOffset, position: { x, z }, rotation }) => {
          const matrix = new Matrix4().makeRotationY(rotation).setPosition(x, getWorldHeight(x, z) + heightOffset, z);
          return createBuildingParts(building, COLOURLESS_PALETTES).map(({ geometry }) => ({
            geometry,
            matrices: [matrix],
          }));
        }),
        ...(lofts ? Object.values(toPlacedLofts(lofts)).flat() : []),
      ];
    }),
  );
  const collider = createLandmarkCollider();
  collider.syncPlacedGeometries("buildings", placedGeometries.flat());
  return (height, point) => {
    const groundHeight = getWorldHeight(point.x, point.z);
    const pose = { heightOffset: height - originY - groundHeight, point, yaw: 0 };
    return roundFitted(computeJumpHeight(pose, getWorldHeight, collider, PROBE_RADIUS) - groundHeight);
  };
};
