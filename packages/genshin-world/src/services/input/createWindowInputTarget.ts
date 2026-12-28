import type { InputTarget } from "genshin-engine";

import { checkIsFieldTarget } from "#src/services/input/checkIsFieldTarget";

// The window as the engine's input reads it: its listeners, its pointer lock, its gamepads, and the fields a key is
// Typed into, which the browser's own selector names
export const createWindowInputTarget = (target: Window): InputTarget => ({
  addEventListener: target.addEventListener.bind(target),
  checkIsFieldTarget,
  checkIsPointerLocked: () => target.document.pointerLockElement !== null,
  getGamepads: () => target.navigator.getGamepads(),
});
