import type { ChestPlace } from "#src/models/chest/ChestPlace";
import type { CooldownGroupReadyAtMap } from "#src/models/gadget/CooldownGroupReadyAtMap";
import type { GadgetRow } from "#src/models/gadget/GadgetRow";
import type { PuzzlePlace } from "#src/models/puzzle/PuzzlePlace";
import type { RegionId } from "#src/models/shared/RegionId";
import type { GroundPoint, InputState } from "genshin-engine";
import type { Object3D } from "three";
import type { Ref } from "vue";

import { WorldFrameSlot } from "#src/models/world/WorldFrameSlot";
import { checkIsQuickSwapOpen } from "#src/services/gadget/checkIsQuickSwapOpen";
import { computeDetectorTarget } from "#src/services/gadget/computeDetectorTarget";
import { getGadgetCooldownSeconds } from "#src/services/gadget/getGadgetCooldownSeconds";
import { quickUseGadget } from "#src/services/gadget/quickUseGadget";
import { readGadgetRows } from "#src/services/gadget/readGadgetRows";
import { stepQuickUseHeldSeconds } from "#src/services/gadget/stepQuickUseHeldSeconds";
import { useWorldFrameStore } from "#src/store/session/frame";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { getSynchronizedFunction } from "@esposter/shared";
import { InputAction } from "genshin-engine";
import { storeToRefs } from "pinia";
import { computed, shallowRef } from "vue";

// The widget config's gadgets, fetched by their key as the world opens, and the gadget equipped to the quick-use slot,
// Which Z uses once its cooldown group is ready. A load that fails is logged and left off, so no gadget is used rather
// Than a wrong one. A used detector's target is read from the places of the region it names, or of the region the
// Player stands in when it names none, which the world holds once the region is in reach
export const useWorldGadgets = ({
  characterBody,
  getRegionChestPlaces,
  getRegionIdAt,
  getRegionPuzzlePlaces,
  inputState,
  openedChestIds,
  placeUsedGadget,
  settledSeelieIds,
}: {
  characterBody: Object3D;
  getRegionChestPlaces: (regionId: "" | RegionId) => readonly ChestPlace[];
  getRegionIdAt: (position: GroundPoint) => "" | RegionId;
  getRegionPuzzlePlaces: (regionId: "" | RegionId) => readonly PuzzlePlace[];
  inputState: InputState;
  openedChestIds: Readonly<Ref<ReadonlySet<string>>>;
  // Places the gadget the player used at the feet it was used at, in the home realm or the open world
  placeUsedGadget: (usedGadget: GadgetRow | undefined, feet: GroundPoint) => void;
  settledSeelieIds: Readonly<Ref<ReadonlySet<string>>>;
}) => {
  const worldFrameStore = useWorldFrameStore();
  const { register } = worldFrameStore;
  const worldScreenStore = useWorldScreenStore();
  const { checkIsWorldInPlay } = worldScreenStore;
  const worldSessionStore = useWorldSessionStore();
  const worldTablesStore = useWorldTablesStore();
  const { inventory } = storeToRefs(worldSessionStore);
  const { getWorldNow, runInSession } = worldSessionStore;
  const gadgetRows = shallowRef<GadgetRow[]>([]);
  getSynchronizedFunction(() =>
    runInSession(
      () => readGadgetRows(worldTablesStore.gameDataBaseUrl),
      (rows) => {
        gadgetRows.value = rows;
      },
    ),
  )();
  const cooldownGroupReadyAtMap = shallowRef<CooldownGroupReadyAtMap>(new Map());
  const equippedGadget = computed(() => gadgetRows.value.find(({ id }) => id === inventory.value.equippedGadgetItemId));
  // Z uses the equipped gadget at `now`, which starts its group's cooldown when it is used. The gadget used is
  // Returned, none when no gadget is equipped or its cooldown refuses the use
  const quickUseEquippedGadget = (now: Temporal.Instant): GadgetRow | undefined => {
    const gadget = equippedGadget.value;
    if (!gadget) return undefined;
    const nextCooldownGroupReadyAtMap = quickUseGadget(cooldownGroupReadyAtMap.value, gadget, now);
    if (!nextCooldownGroupReadyAtMap) return undefined;
    cooldownGroupReadyAtMap.value = nextCooldownGroupReadyAtMap;
    return gadget;
  };
  // The seconds left of the equipped gadget's cooldown at `now`, none when no gadget is equipped
  const getEquippedGadgetCooldown = (now: Temporal.Instant) =>
    equippedGadget.value ? getGadgetCooldownSeconds(cooldownGroupReadyAtMap.value, equippedGadget.value, now) : 0;
  // Z's hold, read each frame: a press released before the quick swap's hold uses the equipped gadget, and a longer
  // Hold opens the quick swap instead. A frame outside the world drops the hold, so a release there is never a use
  let quickUseHeldSeconds = 0;
  const isQuickSwapOpen = shallowRef(false);
  // The chest or Seelie the last used gadget points to, from the position it was used at, the pointer the HUD draws
  // Once its look is read. A use that points to nothing, as a gadget but a detector does, clears it
  const detectorTarget = shallowRef<ChestPlace | PuzzlePlace>();
  const stepQuickUse = ({
    isActive,
    isHeld,
    now,
    position,
    seconds,
  }: {
    isActive: boolean;
    isHeld: boolean;
    now: Temporal.Instant;
    position: GroundPoint;
    seconds: number;
  }): GadgetRow | undefined => {
    const previousHeldSeconds = quickUseHeldSeconds;
    quickUseHeldSeconds = isActive ? stepQuickUseHeldSeconds(previousHeldSeconds, isHeld, seconds) : 0;
    let usedGadget: GadgetRow | undefined;
    if (isActive && !isHeld && previousHeldSeconds > 0 && !checkIsQuickSwapOpen(previousHeldSeconds))
      usedGadget = quickUseEquippedGadget(now);
    if (usedGadget) {
      // A Treasure Compass names its city's region, and a Seelie detector points into the region the player stands in
      const regionId = usedGadget.region || getRegionIdAt(position);
      detectorTarget.value = computeDetectorTarget(usedGadget, {
        chestPlaces: getRegionChestPlaces(regionId),
        openedChestIds: openedChestIds.value,
        position,
        puzzlePlaces: getRegionPuzzlePlaces(regionId),
        settledSeelieIds: settledSeelieIds.value,
      });
    }
    isQuickSwapOpen.value = checkIsQuickSwapOpen(quickUseHeldSeconds);
    return usedGadget;
  };
  register(WorldFrameSlot.QuickUse, ({ delta }) => {
    const usedGadget = stepQuickUse({
      isActive: checkIsWorldInPlay(),
      isHeld:
        inputState.heldActions.has(InputAction.QuickUseGadget) ||
        inputState.pressedActions.has(InputAction.QuickUseGadget),
      now: getWorldNow(),
      position: characterBody.position,
      seconds: delta,
    });
    placeUsedGadget(usedGadget, characterBody.position);
  });
  return { detectorTarget, equippedGadget, gadgetRows, getEquippedGadgetCooldown, isQuickSwapOpen, stepQuickUse };
};
