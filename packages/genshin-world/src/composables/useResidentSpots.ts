import type { RegionData } from "#src/models/world/RegionData";
import type { ResidentSpot } from "#src/models/world/ResidentSpot";
import type { GameClock } from "genshin-engine";

import { computeResidentSpot } from "#src/services/resident/computeResidentSpot";
import { computeShownResidentSpot } from "#src/services/resident/computeShownResidentSpot";
import { createFrustumSetter } from "#src/services/world/createFrustumSetter";
import { Frustum, Vector3 } from "three";
import { shallowRef } from "vue";
import { useSceneFrame } from "vue-threejs-headless";

// Where each resident of the regions in reach stands at the clock's minute, a change of spot held while the resident is
// In view. Read each frame from the clock and the camera, so an hour passing moves them with no watch, and the map is
// Replaced only when a resident's spot has changed. A resident is placed the first frame they are in the data, and one
// Whose region leaves reach is dropped, so coming back into reach places them afresh
export const useResidentSpots = (
  regionDataMap: ReadonlyMap<string, RegionData>,
  gameClock: GameClock,
  origin: Vector3,
  getGroundHeightFunction: () => (x: number, z: number) => number,
) => {
  const frustum = new Frustum();
  const setFrustum = createFrustumSetter();
  const point = new Vector3();
  const shownSpots = new Map<string, ResidentSpot | undefined>();
  const visitedIds = new Set<string>();
  const residentSpots = shallowRef<ReadonlyMap<string, ResidentSpot>>(new Map());
  // A spot's ground height is fixed by its place and the ground, so it is read once per spot rather than every frame it
  // Is tested, and again once the ground is a new one
  let groundHeightMap = new WeakMap<ResidentSpot, number>();
  let readGround: ((x: number, z: number) => number) | undefined;
  // The frustum is in world coordinates, as the terrain's is, so a resident's ground point is tested where it stands
  const checkIsInView = (spot: ResidentSpot): boolean => {
    const { x, z } = spot.position;
    const getGroundHeight = getGroundHeightFunction();
    if (getGroundHeight !== readGround) {
      readGround = getGroundHeight;
      groundHeightMap = new WeakMap();
    }
    let height = groundHeightMap.get(spot);
    if (height === undefined) {
      height = getGroundHeight(x, z);
      groundHeightMap.set(spot, height);
    }
    point.set(x, height, z);
    return frustum.containsPoint(point);
  };

  useSceneFrame(({ camera: activeCamera }) => {
    if (!activeCamera) return;
    setFrustum(frustum, activeCamera, origin);
    let isChanged = false;
    visitedIds.clear();
    for (const { residents } of regionDataMap.values())
      for (const resident of residents) {
        const { id } = resident;
        const targetSpot = computeResidentSpot(resident, gameClock.minutes);
        visitedIds.add(id);
        if (!shownSpots.has(id)) {
          shownSpots.set(id, targetSpot);
          isChanged = true;
          continue;
        }
        const shownSpot = shownSpots.get(id);
        // The spot a change would leave, or the one it would appear at, is the one whose view holds it back
        const viewedSpot = shownSpot ?? targetSpot;
        const isInView = viewedSpot !== undefined && checkIsInView(viewedSpot);
        const nextSpot = computeShownResidentSpot(shownSpot, targetSpot, isInView);
        if (nextSpot === shownSpot) continue;
        shownSpots.set(id, nextSpot);
        isChanged = true;
      }
    for (const id of shownSpots.keys())
      if (!visitedIds.has(id)) {
        shownSpots.delete(id);
        isChanged = true;
      }
    if (!isChanged) return;
    const spots = new Map<string, ResidentSpot>();
    for (const [id, spot] of shownSpots) if (spot) spots.set(id, spot);
    residentSpots.value = spots;
  });

  return { residentSpots };
};
