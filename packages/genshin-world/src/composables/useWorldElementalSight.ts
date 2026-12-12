import type { ElementalSight } from "#src/models/sight/ElementalSight";
import type { InputState } from "genshin-engine";
import type { Object3D } from "three";

import { WorldFrameSlot } from "#src/models/world/WorldFrameSlot";
import { stepElementalSight } from "#src/services/elementalSight/stepElementalSight";
import { useWorldFrameStore } from "#src/store/session/frame";
import { useWorldScreenStore } from "#src/store/session/screen";
import { InputAction } from "genshin-engine";

// Elemental Sight, which its binding turns on and off where the world is open, spreading from the place it was turned
// On. The scene reads it each frame, so it is one object the frame steps in place
export const useWorldElementalSight = ({
  characterBody,
  inputState,
}: {
  characterBody: Object3D;
  inputState: InputState;
}) => {
  const elementalSight: ElementalSight = { isOn: false, origin: { x: 0, z: 0 }, spreadSeconds: 0 };
  const worldFrameStore = useWorldFrameStore();
  const { register } = worldFrameStore;
  const worldScreenStore = useWorldScreenStore();
  const { checkIsWorldInPlay } = worldScreenStore;
  register(WorldFrameSlot.ElementalSight, ({ delta }) => {
    if (checkIsWorldInPlay())
      stepElementalSight(
        elementalSight,
        characterBody.position,
        delta,
        inputState.pressedActions.has(InputAction.ElementalSight),
      );
    else elementalSight.isOn = false;
  });
  return { elementalSight };
};
