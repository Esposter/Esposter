import type WorldCharacter from "#src/components/World/Character/Index.vue";
import type WorldWindrise from "#src/components/World/Windrise/Index.vue";
import type { WorldJumpPose } from "#src/models/world/WorldJumpPose";
import type { ShallowRef } from "vue";

import { useWorldMapStore } from "#src/store/world/map";
import { storeToRefs } from "pinia";
import { shallowRef, watch } from "vue";

// The character is placed once a jump's loading screen covers the view, and the screen lifts only once the regions the
// Camera stands in have settled there, so the character is not seen over ground still being read. It is placed again as
// They settle, since only then is what the jump lands on built. A read that fails settles too, so a failed read lifts
// The screen rather than holding it. How far the land has loaded lights the screen's marks, counted from the placement,
// Since what the camera left had already loaded
export const useWorldTeleportPlacement = ({
  character,
  windrise,
}: {
  character: ShallowRef<InstanceType<typeof WorldCharacter> | null>;
  windrise: ShallowRef<InstanceType<typeof WorldWindrise> | null>;
}) => {
  const worldMapStore = useWorldMapStore();
  const { jumpPose } = storeToRefs(worldMapStore);
  const teleportProgress = shallowRef(0);
  // The completed screen fades out at full progress. Reset as the next one appears, before placement.
  // The same pose can be requested again in the tick that cleared it.
  watch(
    jumpPose,
    (pose) => {
      if (pose) teleportProgress.value = 0;
    },
    { flush: "sync" },
  );
  let placedTeleportPose: undefined | WorldJumpPose;
  const placeTeleport = () => {
    if (!jumpPose.value || jumpPose.value === placedTeleportPose) return;
    placedTeleportPose = jumpPose.value;
    character.value?.place(placedTeleportPose);
  };
  const liftTeleport = () => {
    if (!placedTeleportPose) return;
    // A jump set over the held one is placed as well, and the screen holds for the ground it lands on
    if (jumpPose.value !== placedTeleportPose) {
      placeTeleport();
      return;
    }
    teleportProgress.value = windrise.value?.regionDataProgress ?? 1;
    if (teleportProgress.value < 1) return;
    character.value?.place(placedTeleportPose);
    placedTeleportPose = undefined;
    jumpPose.value = undefined;
  };

  return { liftTeleport, placeTeleport, teleportProgress };
};
