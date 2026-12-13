import type { MapSubareaLabel } from "#src/models/map/MapSubareaLabel";
import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { TransPointUnlock } from "#src/models/transPoint/TransPointUnlock";
import type { Catalogue } from "#src/models/world/Catalogue";
import type { WorldJumpPose } from "#src/models/world/WorldJumpPose";
import type { PlaceLandmark } from "#src/services/world/PlaceLandmark";
import type { GroundPoint } from "genshin-engine";

import { AchievementEventKind } from "#src/models/achievement/AchievementEventKind";
import { Currency } from "#src/models/inventory/Currency";
import { QuestObjectiveKind } from "#src/models/quest/QuestObjectiveKind";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { checkIsWeeklyBossEntrance } from "#src/services/map/checkIsWeeklyBossEntrance";
import { computeJumpPose } from "#src/services/map/computeJumpPose";
import { computeUnlockedJumpLandmarks } from "#src/services/map/computeUnlockedJumpLandmarks";
import { MAP_REFERENCE_ZOOM_METRES } from "#src/services/map/constants";
import { findNearestTeleportWaypoint } from "#src/services/map/findNearestTeleportWaypoint";
import { readMapSubareaLabels } from "#src/services/map/readMapSubareaLabels";
import { LandmarkIdStatuePointIdMap } from "#src/services/statue/LandmarkIdStatuePointIdMap";
import { computeHiddenTransPointIds } from "#src/services/transPoint/computeHiddenTransPointIds";
import { computeLandmarkPointId } from "#src/services/transPoint/computeLandmarkPointId";
import { readOpenWorldTransPointRewards } from "#src/services/transPoint/readOpenWorldTransPointRewards";
import { readOpenWorldTransPointUnlocks } from "#src/services/transPoint/readOpenWorldTransPointUnlocks";
import { readRegionLandmarks } from "#src/services/world/readRegionLandmarks";
import { useWorldAdventureRankStore } from "#src/store/progression/adventureRank";
import { useWorldQuestsStore } from "#src/store/progression/quests";
import { useWorldSaveStore } from "#src/store/session/save";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { getResultAsync, getSynchronizedFunction } from "@esposter/shared";
import { defineStore } from "pinia";
import { computed, shallowRef } from "vue";

// The landmarks the world holds and the ones the player has unlocked, the first unlock of each paid, and the pose a
// Jump lands at. A landmark is unlocked by resonating with it, and each is paid once. The session starts it after the
// Quests and the adventure rank and stops it as it unmounts
export const useWorldMapStore = defineStore("world/map", () => {
  const worldSaveStore = useWorldSaveStore();
  const { register } = worldSaveStore;
  const worldSessionStore = useWorldSessionStore();
  const worldTablesStore = useWorldTablesStore();
  const worldQuestsStore = useWorldQuestsStore();
  const worldAdventureRankStore = useWorldAdventureRankStore();
  const { events, setWallet } = worldSessionStore;
  // Every landmark a jump lands at across the whole catalogue rather than the regions in reach, since the map shows the
  // Whole continent: each region's landmarks file is read once, and a region that fails is logged and left off. The
  // List is complete once every region has settled, read or failed, so isJumpLandmarksLoaded is the point a landmark
  // Can be counted in full. A domain entrance is a jump landmark like a statue or a waypoint, listed once the player
  // Has unlocked it. The map, the minimap, the jump list and a revive offer only the unlocked ones
  const jumpLandmarks = shallowRef<PlaceLandmark[]>([]);
  const unsettledRegionCount = shallowRef<number>();
  const isJumpLandmarksLoaded = computed(() => unsettledRegionCount.value === 0);
  // The subarea labels the open world publishes, each named by its text id in the world's names
  const subareaLabels = shallowRef<MapSubareaLabel[]>([]);
  // The transport points the open world's unlock table lists. One a quest step names stays hidden from the map and the
  // Prompt list until that step is reached
  const transPointUnlocks = shallowRef<TransPointUnlock[]>([]);
  const hiddenTransPointIds = computed(() =>
    computeHiddenTransPointIds(
      transPointUnlocks.value.map(({ pointId }) => pointId),
      worldQuestsStore.questStepTargets.named,
      worldQuestsStore.questStepTargets.reached,
    ),
  );
  const unlockedLandmarkIds = shallowRef<ReadonlySet<string>>(new Set());
  const unlockedLandmarks = computed(() =>
    computeUnlockedJumpLandmarks(
      jumpLandmarks.value,
      unlockedLandmarkIds.value,
      worldAdventureRankStore.completedMainQuestIds,
    ),
  );
  // The jump landmarks the player has yet to unlock, which the prompt list offers to resonate with and the HUD
  // Points to. A domain entrance is one of them, as a statue or a waypoint is. A waypoint the game hides until its step
  // Is left out of them
  const lockedJumpLandmarks = computed(() =>
    jumpLandmarks.value.filter((landmark) => {
      // A weekly boss's entrance opens by its quests, so there is nothing to resonate with
      if (checkIsWeeklyBossEntrance(landmark) || unlockedLandmarkIds.value.has(landmark.id)) return false;
      const pointId = computeLandmarkPointId(landmark.id);
      return pointId === undefined || !hiddenTransPointIds.value.has(pointId);
    }),
  );
  // A jump's pose while the screen is faded for it: set, the screen fades to black, and once that fade ends the
  // Character is placed and the pose let go, so the screen fades back in
  const jumpPose = shallowRef<WorldJumpPose>();
  // Each start and stop begins a new generation, so a read the last session began settles into nothing once the world
  // Has stopped or restarted, rather than into the session that replaced it
  let generation = 0;
  const start = (
    catalogue: Catalogue,
    regionDataBaseUrl: string,
    savedUnlockedLandmarkIds: ReadonlySet<string>,
    characterBody: { position: GroundPoint },
  ) => {
    const startedGeneration = ++generation;
    unlockedLandmarkIds.value = savedUnlockedLandmarkIds;
    // A team that falls and is revived is jumped to the unlocked waypoint nearest where its character stands
    events.on("partyRevived", () => {
      const nearestWaypoint = findNearestTeleportWaypoint(unlockedLandmarks.value, characterBody.position);
      if (nearestWaypoint) jumpTo(computeJumpPose(nearestWaypoint));
    });
    unsettledRegionCount.value = catalogue.regions.length;
    const readRegion = (id: string) => {
      getSynchronizedFunction(() =>
        getResultAsync(() => readRegionLandmarks(regionDataBaseUrl, id)).match(
          ({ landmarks }) => {
            if (startedGeneration !== generation) return;
            jumpLandmarks.value = [...jumpLandmarks.value, ...landmarks];
            unsettledRegionCount.value = (unsettledRegionCount.value ?? 0) - 1;
          },
          (error) => {
            console.error(error);
            if (startedGeneration !== generation) return;
            unsettledRegionCount.value = (unsettledRegionCount.value ?? 0) - 1;
          },
        ),
      )();
    };
    for (const { id } of catalogue.regions) readRegion(id);
    getSynchronizedFunction(() =>
      getResultAsync(() => readMapSubareaLabels(worldTablesStore.gameDataBaseUrl)).match(
        (labels) => {
          if (startedGeneration === generation) subareaLabels.value = labels;
        },
        (error) => {
          console.error(error);
        },
      ),
    )();
    getSynchronizedFunction(() =>
      getResultAsync(() => readOpenWorldTransPointUnlocks(worldTablesStore.gameDataBaseUrl)).match(
        (unlocks) => {
          if (startedGeneration === generation) transPointUnlocks.value = unlocks;
        },
        (error) => {
          console.error(error);
        },
      ),
    )();
  };
  const stop = () => {
    generation++;
    jumpLandmarks.value = [];
    unsettledRegionCount.value = undefined;
    subareaLabels.value = [];
    transPointUnlocks.value = [];
    unlockedLandmarkIds.value = new Set();
    jumpPose.value = undefined;
    mapZoom.value = MAP_REFERENCE_ZOOM_METRES;
  };
  // The Primogems and Adventure EXP a statue or a waypoint pays on its first unlock, from the open world's transport
  // Points by its scene point. A domain entrance has no point, so pays nothing
  const payFirstUnlockReward = getSynchronizedFunction(async (landmarkId: string) => {
    const pointId = computeLandmarkPointId(landmarkId);
    if (pointId === undefined) return;
    await getResultAsync(() => readOpenWorldTransPointRewards(worldTablesStore.gameDataBaseUrl)).match(
      (rewards) => {
        const reward = rewards.find((transPointReward) => transPointReward.pointId === pointId);
        if (!reward) return;
        setWallet({
          ...worldSessionStore.wallet,
          [Currency.Primogem]: worldSessionStore.wallet[Currency.Primogem] + reward.primogems,
        });
        worldAdventureRankStore.gainWorldAdventureExp(reward.adventureExp);
      },
      (error) => {
        console.error(error);
      },
    );
  });
  // A landmark the player activates is unlocked, its first unlock paid, and the world told it was interacted with, by
  // Its id and by its scene point, which the quest step that names a waypoint by its point finishes on
  const activateLandmark = (landmarkId: string) => {
    const isFirstUnlock = !unlockedLandmarkIds.value.has(landmarkId);
    unlockedLandmarkIds.value = new Set([...unlockedLandmarkIds.value, landmarkId]);
    if (isFirstUnlock) payFirstUnlockReward(landmarkId);
    const landmark = jumpLandmarks.value.find(({ id }) => id === landmarkId);
    if (isFirstUnlock && landmark?.kind === LandmarkKind.DomainEntrance)
      events.emit("domainEntryUnlocked", landmark.entryId);
    events.emit("questEvent", { kind: QuestObjectiveKind.Interact, targetId: landmarkId });
    const transPointId = computeLandmarkPointId(landmarkId);
    if (transPointId !== undefined)
      events.emit("questEvent", { kind: QuestObjectiveKind.Interact, targetId: String(transPointId) });
    const pointId = LandmarkIdStatuePointIdMap[landmarkId];
    if (pointId !== undefined)
      events.emit("achievementEvents", [
        { kind: AchievementEventKind.TransPointUnlocked, quantity: 1, targetId: String(pointId) },
      ]);
  };
  // The zoom the open map is at, in metres across its width, which the map's slider and wheel change and the world
  // Keeps from one opening of the map to the next
  const mapZoom = shallowRef(MAP_REFERENCE_ZOOM_METRES);
  const jumpTo = (pose: WorldJumpPose) => {
    jumpPose.value = pose;
    events.emit("teleport", pose);
  };
  // The landmarks unlocked, as the save holds them
  const toSave = (): Pick<GenshinSave, "unlockedLandmarks"> => ({ unlockedLandmarks: [...unlockedLandmarkIds.value] });

  register(toSave);
  return {
    activateLandmark,
    isJumpLandmarksLoaded,
    jumpLandmarks,
    jumpPose,
    jumpTo,
    lockedJumpLandmarks,
    mapZoom,
    start,
    stop,
    subareaLabels,
    unlockedLandmarkIds,
    unlockedLandmarks,
  };
});
