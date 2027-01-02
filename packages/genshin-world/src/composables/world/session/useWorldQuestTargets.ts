import type { QuestMark } from "#src/models/quest/QuestMark";
import type { WorldQuestTargetsOptions } from "#src/models/quest/WorldQuestTargetsOptions";

import { WorldFrameSlot } from "#src/models/world/WorldFrameSlot";
import { findQuestTargetPosition } from "#src/services/quest/findQuestTargetPosition";
import { getEnteredGoToEvents } from "#src/services/quest/getEnteredGoToEvents";
import { getQuestTargetId } from "#src/services/quest/getQuestTargetId";
import { useWorldQuestsStore } from "#src/store/progression/quests";
import { useWorldFrameStore } from "#src/store/session/frame";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldGroundStore } from "#src/store/world/ground";
import { computeGroundDistance, InputAction } from "genshin-engine";
import { storeToRefs } from "pinia";
import { computed, watch } from "vue";

// Where the quests' targets stand from the character: each go-to place the character steps into is a go-to event, and
// The quests' distances and the navigated objective's mark are read off the regions in reach
export const useWorldQuestTargets = ({ mapCamera, windrise }: WorldQuestTargetsOptions) => {
  const worldFrameStore = useWorldFrameStore();
  const { register } = worldFrameStore;
  const worldGroundStore = useWorldGroundStore();
  const { getGroundHeight } = worldGroundStore;
  const worldQuestsStore = useWorldQuestsStore();
  const worldScreenStore = useWorldScreenStore();
  const { checkIsWorldInPlay } = worldScreenStore;
  const { questProgressMap, questsInProgress, questTargetId, trackedQuestId, trackerQuest } =
    storeToRefs(worldQuestsStore);
  const worldSessionStore = useWorldSessionStore();
  const { events } = worldSessionStore;
  // The region map changes in place. Keep its previous membership so a late load can report an arrival without
  // Repeating visits in neighbouring regions. The HUD's initial camera has no player position yet
  const initialCamera = mapCamera.value;
  const regions = computed(() => new Set(windrise.value?.regionDataMap.values()));
  watch([mapCamera, regions], ([camera, loaded], [previousCamera, previousRegions]) => {
    if (camera === initialCamera) return;
    const from = previousCamera === initialCamera ? undefined : previousCamera;
    for (const questEvent of getEnteredGoToEvents(loaded, from, camera, previousRegions))
      events.emit("questEvent", questEvent);
  });
  // How far each quest in progress's objective stands from the character's ground point, in metres, which the quest
  // Screen lists. It is read only while that screen is drawn, and a quest whose target no region in reach places has
  // None
  const questDistanceMap = computed(() => {
    const distanceMap = new Map<string, number>();
    if (!windrise.value) return distanceMap;
    const { regionDataMap, residentSpots } = windrise.value;
    for (const quest of questsInProgress.value) {
      const targetId = getQuestTargetId(quest, questProgressMap.value.get(quest.id));
      const position = targetId ? findQuestTargetPosition(regionDataMap, residentSpots, targetId) : undefined;
      if (position) distanceMap.set(quest.id, computeGroundDistance(position, mapCamera.value));
    }
    return distanceMap;
  });
  // Where the navigated objective stands from the character, which the tracker's line under its title reads: its
  // Distance across the ground, as the quest screen lists it, and its ground's height over the character's ground
  // Point, both read off the world's one ground. None while no quest is navigated to or no region in reach places its
  // Objective
  const questMark = computed<QuestMark | undefined>(() => {
    if (!windrise.value || !questTargetId.value) return undefined;
    const { regionDataMap, residentSpots } = windrise.value;
    const position = findQuestTargetPosition(regionDataMap, residentSpots, questTargetId.value);
    if (!position) return undefined;
    const { x, z } = mapCamera.value;
    return {
      distance: computeGroundDistance(position, mapCamera.value),
      height: getGroundHeight(position.x, position.z) - getGroundHeight(x, z),
    };
  });
  register(WorldFrameSlot.QuestTracker, (_frame, { pressedActions }) => {
    if (checkIsWorldInPlay() && trackerQuest.value && pressedActions.has(InputAction.QuestNavigation))
      trackedQuestId.value = trackerQuest.value.id;
  });
  return { questDistanceMap, questMark };
};
