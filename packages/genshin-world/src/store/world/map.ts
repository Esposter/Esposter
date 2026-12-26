import type { MapPin } from "#src/models/map/MapPin";
import type { MapSubareaLabel } from "#src/models/map/MapSubareaLabel";
import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { TransPointReward } from "#src/models/transPoint/TransPointReward";
import type { TransPointUnlock } from "#src/models/transPoint/TransPointUnlock";
import type { WorldJumpPose } from "#src/models/world/WorldJumpPose";
import type { JumpLandmark } from "#src/services/world/JumpLandmark";
import type { GroundPoint } from "genshin-engine";

import { AchievementEventKind } from "#src/models/achievement/AchievementEventKind";
import { Currency } from "#src/models/inventory/Currency";
import { QuestObjectiveKind } from "#src/models/quest/QuestObjectiveKind";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { checkIsWeeklyBossEntrance } from "#src/services/map/checkIsWeeklyBossEntrance";
import { computeJumpPose } from "#src/services/map/computeJumpPose";
import { computeShownLockedLandmarks } from "#src/services/map/computeShownLockedLandmarks";
import { computeUnlockedJumpLandmarks } from "#src/services/map/computeUnlockedJumpLandmarks";
import { MAP_REFERENCE_ZOOM_METRES } from "#src/services/map/constants";
import { findNearestTeleportWaypoint } from "#src/services/map/findNearestTeleportWaypoint";
import { readMapSubareaLabels } from "#src/services/map/readMapSubareaLabels";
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
import { useWorldLoadingScreenStore } from "#src/store/world/loadingScreen";
import { getSynchronizedFunction, noop } from "@esposter/shared";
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
  const worldLoadingScreenStore = useWorldLoadingScreenStore();
  const { drawScreen } = worldLoadingScreenStore;
  const { events, onWorldReady, runInSession, setWallet } = worldSessionStore;
  // Every landmark a jump lands at across the whole catalogue rather than the regions in reach, since the map shows the
  // Whole continent: each region's landmarks file is read once, and a region that fails is logged and left off. The
  // List is complete once every region has settled, read or failed, so isJumpLandmarksLoaded is the point a landmark
  // Can be counted in full. A domain entrance is a jump landmark like a statue or a waypoint, listed once the player
  // Has unlocked it. The map, the minimap, the jump list and a revive offer only the unlocked ones
  const jumpLandmarks = shallowRef<JumpLandmark[]>([]);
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
  // The Primogems and Adventure EXP each transport point pays, read once the world is ready, so an activation pays in
  // The step that unlocks
  const transPointRewards = shallowRef<TransPointReward[]>();
  const readTransPointRewards = (onRead: (rewards: TransPointReward[]) => void) =>
    runInSession(
      () => readOpenWorldTransPointRewards(worldTablesStore.gameDataBaseUrl),
      (rewards) => {
        transPointRewards.value = rewards;
        onRead(rewards);
      },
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
  // The locked landmarks the open map and the minimap mark
  const shownLockedLandmarks = computed(() =>
    computeShownLockedLandmarks(unlockedLandmarks.value, lockedJumpLandmarks.value),
  );
  // The pins the player placed, which the open map places and removes
  const mapPins = shallowRef<readonly MapPin[]>([]);
  // A jump's pose while its loading screen is up: set, the screen fades in over the world, and once it covers the world
  // The character is placed and the pose let go, so the screen fades away
  const jumpPose = shallowRef<WorldJumpPose>();
  const start = (
    regionDataBaseUrl: string,
    savedUnlockedLandmarkIds: ReadonlySet<string>,
    characterBody: { position: GroundPoint },
    savedMapPins: readonly MapPin[],
  ) => {
    unlockedLandmarkIds.value = savedUnlockedLandmarkIds;
    mapPins.value = savedMapPins;
    // A team that falls and is revived is jumped to the unlocked waypoint nearest where its character stands
    events.on("partyRevived", () => {
      const nearestWaypoint = findNearestTeleportWaypoint(unlockedLandmarks.value, characterBody.position);
      if (nearestWaypoint) jumpTo(computeJumpPose(nearestWaypoint));
    });
    unsettledRegionCount.value = worldTablesStore.catalogue.regions.length;
    const readRegion = (id: string) => {
      getSynchronizedFunction(() =>
        runInSession(
          () => readRegionLandmarks(regionDataBaseUrl, id),
          ({ landmarks }) => {
            jumpLandmarks.value = [...jumpLandmarks.value, ...landmarks];
            unsettledRegionCount.value = (unsettledRegionCount.value ?? 0) - 1;
          },
          () => {
            unsettledRegionCount.value = (unsettledRegionCount.value ?? 0) - 1;
          },
        ),
      )();
    };
    for (const { id } of worldTablesStore.catalogue.regions) readRegion(id);
    getSynchronizedFunction(() =>
      runInSession(
        () => readMapSubareaLabels(worldTablesStore.gameDataBaseUrl),
        (labels) => {
          subareaLabels.value = labels;
        },
      ),
    )();
    getSynchronizedFunction(() =>
      runInSession(
        () => readOpenWorldTransPointUnlocks(worldTablesStore.gameDataBaseUrl),
        (unlocks) => {
          transPointUnlocks.value = unlocks;
        },
      ),
    )();
    onWorldReady(() => {
      getSynchronizedFunction(() => readTransPointRewards(noop))();
    });
  };
  const stop = () => {
    jumpLandmarks.value = [];
    unsettledRegionCount.value = undefined;
    subareaLabels.value = [];
    transPointUnlocks.value = [];
    transPointRewards.value = undefined;
    unlockedLandmarkIds.value = new Set();
    mapPins.value = [];
    jumpPose.value = undefined;
    mapZoom.value = MAP_REFERENCE_ZOOM_METRES;
  };
  // A landmark's unlock, the reward its transport point pays and what the world is told of it, in one step: the save
  // Never holds an unlock whose reward is unpaid. An unlocked landmark is left as it is, as it has no prompt
  const unlockLandmark = (landmarkId: string, rewards: readonly TransPointReward[], onUnlock?: () => void) => {
    if (unlockedLandmarkIds.value.has(landmarkId)) return;
    unlockedLandmarkIds.value = new Set([...unlockedLandmarkIds.value, landmarkId]);
    const transPointId = computeLandmarkPointId(landmarkId);
    const reward = rewards.find((transPointReward) => transPointReward.pointId === transPointId);
    if (reward) {
      setWallet({
        ...worldSessionStore.wallet,
        [Currency.Primogem]: worldSessionStore.wallet[Currency.Primogem] + reward.primogems,
      });
      worldAdventureRankStore.gainWorldAdventureExp(reward.adventureExp);
    }
    const landmark = jumpLandmarks.value.find(({ id }) => id === landmarkId);
    if (landmark?.kind === LandmarkKind.DomainEntrance) events.emit("domainEntryUnlocked", landmark.entryId);
    events.emit("questEvent", { kind: QuestObjectiveKind.Interact, targetId: landmarkId });
    if (transPointId !== undefined)
      events.emit("questEvent", { kind: QuestObjectiveKind.Interact, targetId: String(transPointId) });
    if (transPointId !== undefined && landmark?.kind === LandmarkKind.StatueOfTheSeven)
      events.emit("achievementEvents", [
        { kind: AchievementEventKind.TransPointUnlocked, quantity: 1, targetId: String(transPointId) },
      ]);
    onUnlock?.();
  };
  // A landmark the player activates is unlocked at once when its reward is at hand, and once the rewards are read
  // Otherwise, so a session that stops first leaves it to be activated again. A domain entrance has no transport
  // Point, so pays nothing and waits for no read. The quest step that names a waypoint by its point finishes on this.
  // What else an unlock brings is given to run with it, so none of it is saved for a landmark still locked
  const activateLandmark = (landmarkId: string, onUnlock?: () => void) => {
    if (computeLandmarkPointId(landmarkId) === undefined) unlockLandmark(landmarkId, [], onUnlock);
    else if (transPointRewards.value) unlockLandmark(landmarkId, transPointRewards.value, onUnlock);
    else
      getSynchronizedFunction(() =>
        readTransPointRewards((rewards) => {
          unlockLandmark(landmarkId, rewards, onUnlock);
        }),
      )();
  };
  // The zoom the open map is at, in metres across its width, which the map's slider and wheel change and the world
  // Keeps from one opening of the map to the next
  const mapZoom = shallowRef(MAP_REFERENCE_ZOOM_METRES);
  const jumpTo = (pose: WorldJumpPose) => {
    drawScreen(pose.point);
    jumpPose.value = pose;
    events.emit("teleport", pose);
  };
  // The landmarks unlocked and the pins placed, as the save holds them
  const toSave = (): Pick<GenshinSave, "mapPins" | "unlockedLandmarks"> => ({
    ...(mapPins.value.length > 0 && { mapPins: [...mapPins.value] }),
    unlockedLandmarks: [...unlockedLandmarkIds.value],
  });

  register(toSave);
  return {
    activateLandmark,
    isJumpLandmarksLoaded,
    jumpLandmarks,
    jumpPose,
    jumpTo,
    lockedJumpLandmarks,
    mapPins,
    mapZoom,
    shownLockedLandmarks,
    start,
    stop,
    subareaLabels,
    unlockedLandmarkIds,
    unlockedLandmarks,
  };
});
