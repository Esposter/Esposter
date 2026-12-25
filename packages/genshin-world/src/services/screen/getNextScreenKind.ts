import type { InputAction } from "genshin-engine";

import { ScreenKind } from "#src/models/screen/ScreenKind";
import { CLOSING_INPUT_ACTIONS } from "#src/services/screen/constants";
import { InputActionScreenKindMap } from "#src/services/screen/InputActionScreenKindMap";
import { ScreenKindParentMap } from "#src/services/screen/ScreenKindParentMap";

// What is open once a frame's pressed actions are read, one screen at a time over the world: from the world a shortcut
// Opens its screen, Escape and a pad's Start the Paimon menu among them; over a screen its own shortcut, Escape, Start
// Or a pad's cancel closes it to the world, or to the screen it was opened from, and every other shortcut waits. A talk
// And a duel stay open whatever is pressed, as only their own end closes them. A Special Story Mode step keeps the
// Paimon menu shut from the world
export const getNextScreenKind = (
  screenKind: ScreenKind,
  pressedActions: ReadonlySet<InputAction>,
  { isPaimonMenuLocked }: { isPaimonMenuLocked: boolean },
): ScreenKind => {
  if (screenKind === ScreenKind.Dialogue || screenKind === ScreenKind.GcgDuel) return screenKind;

  for (const action of pressedActions) {
    const actionScreenKind = InputActionScreenKindMap[action];
    const isLockedOut = isPaimonMenuLocked && actionScreenKind === ScreenKind.PaimonMenu;
    if (screenKind === ScreenKind.World && actionScreenKind && !isLockedOut) return actionScreenKind;
    else if (
      screenKind !== ScreenKind.World &&
      (CLOSING_INPUT_ACTIONS.includes(action) || actionScreenKind === screenKind)
    )
      return ScreenKindParentMap[screenKind] ?? ScreenKind.World;
  }

  return screenKind;
};
