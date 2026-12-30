import type WorldCharacter from "#src/components/World/Character/Index.vue";
import type WorldWindrise from "#src/components/World/Windrise/Index.vue";
import type { ShallowRef } from "vue";

import { useWorldMapStore } from "#src/store/world/map";
import { storeToRefs } from "pinia";
import { shallowRef, watch } from "vue";

// The character is placed once a jump's loading screen covers the view, and the screen lifts only once the regions the
// Camera stands in have settled there and all that arrived is built, so the character is not seen over ground still
// Being read. It is placed again then, since only then does what the jump lands on stand. A read that fails settles
// Too, so a failed read lifts the screen rather than holding it. How far the land has loaded lights the screen's marks,
// Counted from the placement, since what the camera left had already loaded
export const useWorldTeleportPlacement = ({
  character,
  windrise,
}: {
  character: ShallowRef<null | Pick<InstanceType<typeof WorldCharacter>, "place">>;
  windrise: ShallowRef<null | Pick<InstanceType<typeof WorldWindrise>, "isArrivalSettled" | "regionDataProgress">>;
}) => {
  const worldMapStore = useWorldMapStore();
  const { jumpPose } = storeToRefs(worldMapStore);
  const teleportProgress = shallowRef(0);
  // Vue can keep the screen mounted across two trips in the same tick. Only the actual leave ends its cover.
  let isCovered = false;
  let isPlaced = false;
  // The completed screen fades out at full progress. Reset as the next one appears, before placement.
  // The same pose can be requested again in the tick that cleared it.
  watch(
    jumpPose,
    (pose) => {
      isPlaced = false;
      if (pose) teleportProgress.value = 0;
    },
    { flush: "sync" },
  );
  const placeTeleport = () => {
    if (!jumpPose.value || isPlaced) return;
    isCovered = true;
    isPlaced = true;
    character.value?.place(jumpPose.value);
  };
  const leaveTeleport = () => {
    isCovered = false;
  };
  const liftTeleport = () => {
    if (!isCovered || !jumpPose.value) return;
    // A jump set over the held one is placed as well, and the screen holds for the ground it lands on
    if (!isPlaced) {
      placeTeleport();
      return;
    }
    teleportProgress.value = windrise.value?.regionDataProgress ?? 1;
    if (teleportProgress.value < 1 || (windrise.value && !windrise.value.isArrivalSettled)) return;
    character.value?.place(jumpPose.value);
    jumpPose.value = undefined;
  };

  return { leaveTeleport, liftTeleport, placeTeleport, teleportProgress };
};
