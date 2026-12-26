import type WorldCharacter from "#src/components/World/Character/Index.vue";
import type WorldWindrise from "#src/components/World/Windrise/Index.vue";
import type { WorldJumpPose } from "#src/models/world/WorldJumpPose";
import type { ShallowRef } from "vue";

import { useWorldMapStore } from "#src/store/world/map";
import { storeToRefs } from "pinia";

// The character is placed as the teleport's fade covers the view, and the fade lifts only once the regions the camera
// Stands in have settled there, so the character is not seen over ground still being read. It is placed again as they
// Settle, since only then is what the jump lands on built. A read that fails settles too, so a failed read lifts the
// Fade rather than holding it
export const useWorldTeleportPlacement = ({
  character,
  windrise,
}: {
  character: ShallowRef<InstanceType<typeof WorldCharacter> | null>;
  windrise: ShallowRef<InstanceType<typeof WorldWindrise> | null>;
}) => {
  const worldMapStore = useWorldMapStore();
  const { jumpPose } = storeToRefs(worldMapStore);
  let placedTeleportPose: undefined | WorldJumpPose;
  const placeTeleport = () => {
    if (!jumpPose.value || jumpPose.value === placedTeleportPose) return;
    placedTeleportPose = jumpPose.value;
    character.value?.place(placedTeleportPose);
  };
  const liftTeleport = () => {
    if (!placedTeleportPose) return;
    // A jump set over the held one is placed as well, and the fade holds for the ground it lands on
    if (jumpPose.value !== placedTeleportPose) {
      placeTeleport();
      return;
    }
    if (!(windrise.value?.isRegionDataSettled ?? true)) return;
    character.value?.place(placedTeleportPose);
    placedTeleportPose = undefined;
    jumpPose.value = undefined;
  };

  return { liftTeleport, placeTeleport };
};
