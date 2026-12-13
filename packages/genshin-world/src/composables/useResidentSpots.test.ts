import type { RegionData } from "#src/models/world/RegionData";
import type { Resident } from "#src/models/world/Resident";
import type { GameClock } from "genshin-engine";
import type { Camera } from "three";
import type { SceneClock } from "vue-threejs-headless";

import { useResidentSpots } from "#src/composables/useResidentSpots";
import { DAY_END_MINUTES, DAY_START_MINUTES } from "#src/services/resident/constants";
import { renderFrame } from "#src/services/shared/renderFrame.test";
import { stubSceneFrame } from "#src/services/shared/stubSceneFrame.test";
import { PerspectiveCamera, Vector3 } from "three";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

const getFlatGroundHeight = (): number => 0;
const { camera, onBeforeRender } = vi.hoisted(() => {
  const view: { value?: Camera | undefined } = { value: undefined };
  return { camera: view, onBeforeRender: vi.fn<(callback: () => void) => void>() };
});

vi.mock(import("vue-threejs-headless"), async (importOriginal) => ({
  ...(await importOriginal()),
  useSceneFrame: (callback: (clock: SceneClock) => void) => {
    stubSceneFrame(callback, onBeforeRender, () => camera.value as PerspectiveCamera);
  },
}));

describe(useResidentSpots, () => {
  beforeEach(() => {
    // A default camera looks down the negative z axis, so a resident at a positive z stands behind it, in no view
    camera.value = new PerspectiveCamera();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  test("setting the time moves residents", () => {
    expect.hasAssertions();

    const resident: Resident = {
      areaId: "areaId",
      day: { position: { x: 0, z: 1 }, rotation: 0 },
      id: "id",
      nameTextId: "nameTextId",
      night: { position: { x: 1, z: 1 }, rotation: 0 },
      talkId: "talkId",
    };
    const regionData: RegionData = {
      enemyCamps: [],
      goToPlaces: [],
      id: "id",
      landmarks: [],
      outcropPlaces: [],
      residents: [resident],
      rivers: [],
      waterfalls: [],
    };
    const regionDataMap = new Map([[regionData.id, regionData]]);
    const gameClock: GameClock = { minutes: DAY_START_MINUTES, minutesPerSecond: 0 };
    const { residentSpots } = useResidentSpots(regionDataMap, gameClock, new Vector3(), () => () => 0);
    renderFrame(onBeforeRender);

    expect(residentSpots.value.get(resident.id)).toStrictEqual(resident.day);

    gameClock.minutes = DAY_END_MINUTES;
    renderFrame(onBeforeRender);

    expect(residentSpots.value.get(resident.id)).toStrictEqual(resident.night);
  });

  test("a resident spot follows ground that arrives later", () => {
    expect.hasAssertions();

    const resident: Resident = {
      areaId: "areaId",
      day: { position: { x: 0, z: -10 }, rotation: 0 },
      id: "id",
      nameTextId: "nameTextId",
      night: { position: { x: 1, z: -10 }, rotation: 0 },
      talkId: "talkId",
    };
    const regionData: RegionData = {
      enemyCamps: [],
      goToPlaces: [],
      id: "id",
      landmarks: [],
      outcropPlaces: [],
      residents: [resident],
      rivers: [],
      waterfalls: [],
    };
    const regionDataMap = new Map([[regionData.id, regionData]]);
    const gameClock: GameClock = { minutes: DAY_START_MINUTES, minutesPerSecond: 0 };
    // The day spot is in view on the ground there is at first, so its change to night waits
    let getGroundHeight: (x: number, z: number) => number = getFlatGroundHeight;
    const { residentSpots } = useResidentSpots(regionDataMap, gameClock, new Vector3(), () => getGroundHeight);
    renderFrame(onBeforeRender);
    gameClock.minutes = DAY_END_MINUTES;
    renderFrame(onBeforeRender);

    expect(residentSpots.value.get(resident.id)).toStrictEqual(resident.day);

    // The ground arrives higher, which puts the day spot out of view, so the change goes through
    getGroundHeight = () => 20;
    renderFrame(onBeforeRender);

    expect(residentSpots.value.get(resident.id)).toStrictEqual(resident.night);
  });
});
