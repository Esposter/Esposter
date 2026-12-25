import type { OculusPlace } from "#src/models/oculus/OculusPlace";
import type { StatueLevel } from "#src/models/statue/StatueLevel";
import type { TransPointReward } from "#src/models/transPoint/TransPointReward";

import { OculusKind } from "#src/models/oculus/OculusKind";
import { RegionId } from "#src/models/shared/RegionId";
import { flushReads } from "#src/services/shared/flushReads.test";
import { OCULUS_TOUCH_RADIUS } from "#src/services/statue/constants";
import { readStatueLevels } from "#src/services/statue/readStatueLevels";
import { readOpenWorldTransPointRewards } from "#src/services/transPoint/readOpenWorldTransPointRewards";
import { useWorldInteractionStore } from "#src/store/session/interaction";
import { useWorldSessionStore } from "#src/store/session/session";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { useWorldMapStore } from "#src/store/world/map";
import { useWorldStatuesStore } from "#src/store/world/statues";
import { takeOne } from "@esposter/shared";
import { InteractionKind } from "genshin-interface";
import { storeToRefs } from "pinia";
import { describe, expect, onTestFinished, test, vi } from "vitest";

vi.mock(import("#src/services/statue/readStatueLevels"));
vi.mock(import("#src/services/transPoint/readOpenWorldTransPointRewards"));

// The player activating a statue's landmark, which the statue's unlock answers
const activateStatue = (id: string) => ({
  id,
  kind: InteractionKind.Activate,
  name: "",
  position: { x: 0, y: 0, z: 0 },
});

describe(useWorldStatuesStore, () => {
  const FOUND_OCULUS_ID = "a";
  const UNFOUND_OCULUS_ID = "b";
  const PLACES: OculusPlace[] = [
    { id: FOUND_OCULUS_ID, kind: OculusKind.Anemoculus, position: { x: 0, z: 0 } },
    { id: UNFOUND_OCULUS_ID, kind: OculusKind.Anemoculus, position: { x: 1, z: 0 } },
  ];
  const FAR_X = -100;
  const STATUE_LANDMARK_ID = "mondstadt-seven-statue-4";
  const start = async (characterPosition = { x: FAR_X, z: 0 }) => {
    startTestWorldSession();
    const worldStatuesStore = useWorldStatuesStore();
    worldStatuesStore.start({
      characterBody: { position: characterPosition },
      foundOculusIds: new Set([FOUND_OCULUS_ID]),
      getMapCamera: () => ({ facing: 0, x: 0, yaw: 0, z: 0 }),
      getRegionOculusMap: () => new Map([[RegionId.Liyue, PLACES]]),
      regionStatueProgressMap: new Map(),
    });
    await flushReads();
    return worldStatuesStore;
  };

  test("the Oculi the save names as found are not stood in", async () => {
    expect.hasAssertions();

    const worldStatuesStore = await start();

    expect(worldStatuesStore.unfoundOculusPlaces.map(({ id }) => id)).toStrictEqual([UNFOUND_OCULUS_ID]);
    expect(worldStatuesStore.findTouchedOculus()).toBeUndefined();
  });

  test("an Oculus found counts for the region it stands in", async () => {
    expect.hasAssertions();

    const worldStatuesStore = await start({ x: 1 + OCULUS_TOUCH_RADIUS, z: 0 });

    expect(worldStatuesStore.findTouchedOculus()).toStrictEqual({
      place: takeOne(PLACES, 1),
      regionId: RegionId.Liyue,
    });
  });

  test("an Oculus the save names as found is not touched", async () => {
    expect.hasAssertions();

    const worldStatuesStore = await start({ x: -OCULUS_TOUCH_RADIUS, z: 0 });

    expect(worldStatuesStore.findTouchedOculus()).toBeUndefined();
  });

  test("stopping gives back an empty world", async () => {
    expect.hasAssertions();

    const worldStatuesStore = await start();
    worldStatuesStore.stop();

    expect(worldStatuesStore.foundOculusIds.size).toBe(0);
    expect(worldStatuesStore.oculusPlaces).toStrictEqual([]);
    expect(worldStatuesStore.findTouchedOculus()).toBeUndefined();
  });

  test("a resonance whose levels arrive after its session has stopped starts no region", async () => {
    expect.hasAssertions();

    const levelsRead = Promise.withResolvers<StatueLevel[]>();
    vi.mocked(readStatueLevels).mockReturnValueOnce(levelsRead.promise);
    const worldStatuesStore = await start();
    const { regionStatueProgressMap } = storeToRefs(worldStatuesStore);
    const worldSessionStore = useWorldSessionStore();
    const { stop } = worldStatuesStore;
    worldStatuesStore.resonateStatue(STATUE_LANDMARK_ID);

    worldSessionStore.stop();
    stop();
    levelsRead.resolve([]);
    await flushReads();

    expect(regionStatueProgressMap.value.size).toBe(0);
  });

  test("a locked statue pressed is neither unlocked nor resonated until its rewards are read", async () => {
    expect.hasAssertions();

    const rewardsRead = Promise.withResolvers<TransPointReward[]>();
    vi.mocked(readOpenWorldTransPointRewards).mockReturnValueOnce(rewardsRead.promise);
    vi.mocked(readStatueLevels).mockResolvedValueOnce([]);
    const worldStatuesStore = await start();
    const worldMapStore = useWorldMapStore();
    const worldInteractionStore = useWorldInteractionStore();
    const { dispatchInteraction } = worldInteractionStore;

    dispatchInteraction(activateStatue(STATUE_LANDMARK_ID));
    await flushReads();

    expect(worldMapStore.unlockedLandmarkIds.has(STATUE_LANDMARK_ID)).toBe(false);
    expect(worldStatuesStore.regionStatueProgressMap.size).toBe(0);

    rewardsRead.resolve([]);
    await flushReads();

    expect(worldMapStore.unlockedLandmarkIds.has(STATUE_LANDMARK_ID)).toBe(true);
    expect(worldStatuesStore.regionStatueProgressMap.size).toBe(1);
  });

  test("a session that stops before a locked statue's rewards land neither unlocks it nor resonates its region", async () => {
    expect.hasAssertions();

    const rewardsRead = Promise.withResolvers<TransPointReward[]>();
    vi.mocked(readOpenWorldTransPointRewards).mockReturnValueOnce(rewardsRead.promise);
    vi.mocked(readStatueLevels).mockResolvedValueOnce([]);
    // A stopped session never reads the levels, so the queued value is cleared rather than left for the next case
    onTestFinished(() => {
      vi.mocked(readStatueLevels).mockReset();
    });
    const worldStatuesStore = await start();
    const worldMapStore = useWorldMapStore();
    const worldSessionStore = useWorldSessionStore();
    const worldInteractionStore = useWorldInteractionStore();
    const { dispatchInteraction } = worldInteractionStore;

    dispatchInteraction(activateStatue(STATUE_LANDMARK_ID));
    await flushReads();
    worldSessionStore.stop();
    rewardsRead.resolve([]);
    await flushReads();

    expect(worldMapStore.unlockedLandmarkIds.has(STATUE_LANDMARK_ID)).toBe(false);
    expect(worldStatuesStore.regionStatueProgressMap.size).toBe(0);
  });

  test("an Oculus whose region's levels arrive after its session has stopped is not found", async () => {
    expect.hasAssertions();

    const levelsRead = Promise.withResolvers<StatueLevel[]>();
    vi.mocked(readStatueLevels).mockReturnValueOnce(levelsRead.promise);
    const worldStatuesStore = await start();
    const { foundOculusIds } = storeToRefs(worldStatuesStore);
    const worldSessionStore = useWorldSessionStore();
    const { stop } = worldStatuesStore;
    worldStatuesStore.collectOculus(RegionId.Liyue, takeOne(PLACES, 1));

    worldSessionStore.stop();
    stop();
    levelsRead.resolve([]);
    await flushReads();

    expect(foundOculusIds.value.has(UNFOUND_OCULUS_ID)).toBe(false);
  });
});
