import type { Input } from "#src/models/input/Input";
import type { InputAction } from "#src/models/input/InputAction";
import type { InputGamepad } from "#src/models/input/InputGamepad";
import type { InputState } from "#src/models/input/InputState";
import type { InputTarget } from "#src/models/input/InputTarget";

import {
  FOCUS_KEY_CODES,
  GAMEPAD_BUTTONS,
  GAMEPAD_LOOK_RADIANS_PER_SECOND,
  KEY_CODE_BACKWARD,
  KEY_CODE_FORWARD,
  KEY_CODE_LEFT,
  KEY_CODE_RIGHT,
  MOUSE_BUTTONS,
  MOUSE_LOOK_MAX_PIXELS_PER_EVENT,
  MOUSE_LOOK_RADIANS_PER_PIXEL,
} from "#src/input/constants";
import { createIdleInputState } from "#src/input/createIdleInputState";
import { InputActionBindingMap } from "#src/input/InputActionBindingMap";
import { toAxis } from "#src/input/toAxis";
import { toClamped } from "#src/input/toClamped";
import { toDeadzoned } from "#src/input/toDeadzoned";
import { GamepadButton } from "#src/models/input/GamepadButton";
import { InputActions } from "#src/models/input/InputAction";

// The keys and mouse buttons held, the pointer's movement while it is locked, and the first gamepad's sticks and
// Buttons, all read through the target handed in, once a frame. The look is what the pointer moved since the last read,
// The zoom the wheel's notches since then, and the move is the keys and the stick combined, a pair of opposite keys
// Cancelling. An action is held while every code of one of its chords is, and pressed when a chord's last code was
// Pressed since the last read with the rest held, the longest chord pressed by a code winning, so a gamepad's bumper
// And A face button are the bumper's shortcut alone. A bound key's browser default is prevented, but for the keys focus
// Moves with, and a key typed into a field is the field's. A window that loses focus hears no key's release, so a blur
// Lets go of every key and leaves the gamepad unread until the focus is back, while an event sent on the window
// Meanwhile, as a dev command's is, is still read. The touch controls drawn over the world press a code through its
// On-screen button, push an on-screen stick read with the gamepad's, and turn the look as a drag across the screen does
export const createInput = (target: InputTarget): Input => {
  const controller = new AbortController();
  const { signal } = controller;
  const heldCodes = new Set<string>();
  const pressedCodes = new Set<string>();
  const boundCodes = new Set(InputActions.flatMap((action) => InputActionBindingMap[action].flat()));
  // The length of the longest chord a code pressed since the last read triggers
  const codeChordLengthMap = new Map<string, number>();
  let pendingLookYaw = 0;
  let pendingLookPitch = 0;
  let pendingZoomSteps = 0;
  const resetPendingMotion = () => {
    pendingLookYaw = 0;
    pendingLookPitch = 0;
    pendingZoomSteps = 0;
  };
  // Whether the next pointer move is the first since the pointer was locked, which Chromium reports as one spurious
  // Jump
  let isFirstMoveSinceLock = false;
  // The touch controls' on-screen stick, read with the gamepad's left stick
  let touchStickX = 0;
  let touchStickY = 0;
  const heldActions = new Set<InputAction>();
  const pressedActions = new Set<InputAction>();
  const inputState: InputState = { ...createIdleInputState(), heldActions, pressedActions };
  let isDisposed = false;
  // Whether the window has the focus, without which the gamepad is played in another window
  let isFocused = true;
  const press = (code: string) => {
    if (!heldCodes.has(code)) pressedCodes.add(code);
    heldCodes.add(code);
  };
  // The first gamepad while the window has the focus, each of its buttons that is down handed to the function given
  const readGamepad = (pressButton: (button: string) => void) => {
    let gamepad: InputGamepad | undefined;
    if (isFocused)
      for (const candidate of target.getGamepads())
        if (candidate !== null) {
          gamepad = candidate;
          break;
        }
    let buttonIndex = 0;
    for (const button of GAMEPAD_BUTTONS) {
      if (gamepad?.buttons[buttonIndex]?.pressed) pressButton(button);
      else heldCodes.delete(button);
      buttonIndex++;
    }
    return gamepad;
  };
  const clearInput = () => {
    heldCodes.clear();
    pressedCodes.clear();
    resetPendingMotion();
    touchStickX = 0;
    touchStickY = 0;
    heldActions.clear();
    pressedActions.clear();
    // The session keeps the first frame's object and reads it even after focus changes.
    Object.assign(inputState, createIdleInputState(), { heldActions, pressedActions });
  };
  // Whether the chord's last code was pressed since the last read with every other one held
  const checkIsChordTriggered = (chord: readonly string[]): boolean => {
    let codeCount = 0;
    for (const code of chord) {
      codeCount++;
      if (codeCount === chord.length ? !pressedCodes.has(code) : !heldCodes.has(code)) return false;
    }
    return true;
  };
  // Whether every code of the chord is held, a loop rather than a callback so a frame builds none
  const checkIsChordHeld = (chord: readonly string[]): boolean => {
    for (const code of chord) if (!heldCodes.has(code)) return false;
    return true;
  };
  target.addEventListener(
    "keydown",
    (event) => {
      if (event.isComposing || target.checkIsFieldTarget(event.target)) return;
      if (boundCodes.has(event.code) && !FOCUS_KEY_CODES.includes(event.code)) event.preventDefault();
      // A repeat can arrive here after the original press went to a field or was cleared on blur.
      if (!event.repeat) press(event.code);
    },
    { signal },
  );
  target.addEventListener(
    "keyup",
    (event) => {
      heldCodes.delete(event.code);
    },
    { signal },
  );
  target.addEventListener(
    "mousedown",
    (event) => {
      const button = MOUSE_BUTTONS[event.button];
      if (button) press(button);
    },
    { signal },
  );
  target.addEventListener(
    "mouseup",
    (event) => {
      const button = MOUSE_BUTTONS[event.button];
      if (button) heldCodes.delete(button);
    },
    { signal },
  );
  target.addEventListener(
    "blur",
    () => {
      isFocused = false;
      clearInput();
    },
    { signal },
  );
  target.addEventListener(
    "focus",
    () => {
      if (isFocused) return;
      isFocused = true;
      // Buttons already down on return are held. Only a new press should confirm an action or change tabs.
      readGamepad((button) => {
        heldCodes.add(button);
      });
    },
    { signal },
  );
  target.addEventListener(
    "pointerlockchange",
    () => {
      isFirstMoveSinceLock = target.checkIsPointerLocked();
    },
    { signal },
  );
  target.addEventListener(
    "mousemove",
    (event) => {
      if (!target.checkIsPointerLocked()) return;
      const isFirstMove = isFirstMoveSinceLock;
      isFirstMoveSinceLock = false;
      if (isFirstMove) return;
      if (
        Math.abs(event.movementX) > MOUSE_LOOK_MAX_PIXELS_PER_EVENT ||
        Math.abs(event.movementY) > MOUSE_LOOK_MAX_PIXELS_PER_EVENT
      )
        return;
      pendingLookYaw -= event.movementX * MOUSE_LOOK_RADIANS_PER_PIXEL;
      pendingLookPitch -= event.movementY * MOUSE_LOOK_RADIANS_PER_PIXEL;
    },
    { signal },
  );
  target.addEventListener(
    "wheel",
    (event) => {
      pendingZoomSteps += Math.sign(event.deltaY);
    },
    { signal },
  );
  return {
    dispose: () => {
      controller.abort();
      isDisposed = true;
      clearInput();
    },
    press,
    readInput: (frameSeconds) => {
      if (isDisposed) return inputState;
      const [stickX = 0, stickY = 0, lookStickX = 0, lookStickY = 0] = readGamepad(press)?.axes ?? [];

      inputState.lookYaw = pendingLookYaw - toDeadzoned(lookStickX) * GAMEPAD_LOOK_RADIANS_PER_SECOND * frameSeconds;
      inputState.lookPitch =
        pendingLookPitch - toDeadzoned(lookStickY) * GAMEPAD_LOOK_RADIANS_PER_SECOND * frameSeconds;
      inputState.zoomSteps = pendingZoomSteps;
      resetPendingMotion();
      inputState.moveForward = toClamped(
        toAxis(heldCodes.has(KEY_CODE_FORWARD), heldCodes.has(KEY_CODE_BACKWARD)) - toDeadzoned(stickY) - touchStickY,
      );
      inputState.moveRight = toClamped(
        toAxis(heldCodes.has(KEY_CODE_RIGHT), heldCodes.has(KEY_CODE_LEFT)) + toDeadzoned(stickX) + touchStickX,
      );
      inputState.menuDown = toClamped(
        toAxis(heldCodes.has(GamepadButton.DirectionalPadDown), heldCodes.has(GamepadButton.DirectionalPadUp)) +
          toDeadzoned(stickY),
      );
      inputState.menuRight = toClamped(
        toAxis(heldCodes.has(GamepadButton.DirectionalPadRight), heldCodes.has(GamepadButton.DirectionalPadLeft)) +
          toDeadzoned(stickX),
      );
      inputState.menuTabSteps = toAxis(
        pressedCodes.has(GamepadButton.RightBumper),
        pressedCodes.has(GamepadButton.LeftBumper),
      );
      codeChordLengthMap.clear();
      for (const action of InputActions)
        for (const chord of InputActionBindingMap[action]) {
          const lastCode = chord.at(-1);
          if (lastCode !== undefined && checkIsChordTriggered(chord))
            codeChordLengthMap.set(lastCode, Math.max(codeChordLengthMap.get(lastCode) ?? 0, chord.length));
        }
      heldActions.clear();
      pressedActions.clear();
      for (const action of InputActions)
        for (const chord of InputActionBindingMap[action]) {
          const lastCode = chord.at(-1);
          if (checkIsChordHeld(chord)) heldActions.add(action);
          if (
            lastCode !== undefined &&
            checkIsChordTriggered(chord) &&
            chord.length === codeChordLengthMap.get(lastCode)
          )
            pressedActions.add(action);
        }
      pressedCodes.clear();
      return inputState;
    },
    release: (code) => {
      heldCodes.delete(code);
    },
    setTouchStick: (x, y) => {
      touchStickX = x;
      touchStickY = y;
    },
    turn: (lookYaw, lookPitch) => {
      pendingLookYaw += lookYaw;
      pendingLookPitch += lookPitch;
    },
  };
};
