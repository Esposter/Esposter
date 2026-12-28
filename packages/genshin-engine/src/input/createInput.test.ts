import type { InputGamepad } from "#src/models/input/InputGamepad";

import {
  GAMEPAD_BUTTONS,
  GAMEPAD_STICK_DEADZONE,
  KEY_CODE_BACKWARD,
  KEY_CODE_FORWARD,
  KEY_CODE_RIGHT,
  MOUSE_LOOK_MAX_PIXELS_PER_EVENT,
  MOUSE_LOOK_RADIANS_PER_PIXEL,
} from "#src/input/constants";
import { createIdleInputState } from "#src/input/createIdleInputState";
import { createInput } from "#src/input/createInput";
import { GamepadButton } from "#src/models/input/GamepadButton";
import { InputAction } from "#src/models/input/InputAction";
import { describe, expect, test } from "vitest";

// A key event sent from an element, as a key typed into a field is: the target is that element, which a plain event
// Target has none of, so the test sets it on the event
const createKeyEventFrom = (element: object, code: string) =>
  Object.defineProperty(Object.assign(new Event("keydown", { cancelable: true }), { code }), "target", {
    value: element,
  });

describe(createInput, () => {
  const POINTER_MOVE = 10;
  const STICK_AXIS = 0.5;
  // An element standing in for the one holding the pointer lock
  const LOCKED_ELEMENT: object = {};
  // An element standing in for a field, whose keys are typed into it rather than sent on the window
  const FIELD_ELEMENT: object = {};
  // An event target standing in for the window, with the gamepads it reports and the element holding its pointer lock
  const createTarget = (gamepads: (InputGamepad | null)[] = [], pointerLockElement: null | object = null) =>
    Object.assign(new EventTarget(), {
      checkIsFieldTarget: (eventTarget: EventTarget | null) => eventTarget === FIELD_ELEMENT,
      checkIsPointerLocked: () => pointerLockElement !== null,
      getGamepads: () => gamepads,
    });

  test("moves by the keys held, a pair held against each other cancelling", () => {
    expect.hasAssertions();

    const target = createTarget();
    const { readInput } = createInput(target);
    target.dispatchEvent(Object.assign(new Event("keydown"), { code: KEY_CODE_FORWARD }));
    target.dispatchEvent(Object.assign(new Event("keydown"), { code: KEY_CODE_BACKWARD }));
    target.dispatchEvent(Object.assign(new Event("keydown"), { code: KEY_CODE_RIGHT }));

    expect({ moveForward: readInput(0).moveForward, moveRight: readInput(0).moveRight }).toStrictEqual({
      moveForward: 0,
      moveRight: 1,
    });
  });

  test("discards held and pending input when the target loses focus", () => {
    expect.hasAssertions();

    const target = createTarget();
    const { readInput, setTouchStick, turn } = createInput(target);
    target.dispatchEvent(Object.assign(new Event("keydown"), { code: KEY_CODE_FORWARD }));
    target.dispatchEvent(Object.assign(new Event("keydown"), { code: "KeyM" }));
    target.dispatchEvent(Object.assign(new Event("wheel"), { deltaY: POINTER_MOVE }));
    setTouchStick(STICK_AXIS, STICK_AXIS);
    turn(POINTER_MOVE, POINTER_MOVE);
    target.dispatchEvent(new Event("blur"));

    expect(readInput(0)).toStrictEqual(createIdleInputState());

    target.dispatchEvent(new Event("focus"));
    target.dispatchEvent(Object.assign(new Event("keydown"), { code: KEY_CODE_FORWARD, repeat: true }));

    expect(readInput(0)).toStrictEqual(createIdleInputState());
  });

  test("a gamepad stays idle while blurred and a held bumper does not step again on focus", () => {
    expect.hasAssertions();

    const bumper = { pressed: true };
    const buttons = GAMEPAD_BUTTONS.map((button) =>
      button === GamepadButton.RightBumper ? bumper : { pressed: false },
    );
    const target = createTarget([{ axes: [STICK_AXIS], buttons }]);
    const { readInput } = createInput(target);
    const state = readInput(0);

    expect(state.menuTabSteps).toBe(1);

    target.dispatchEvent(new Event("blur"));
    readInput(0);

    expect(state).toStrictEqual(createIdleInputState());

    target.dispatchEvent(new Event("focus"));
    readInput(0);

    expect(state.menuTabSteps).toBe(0);
    expect(state.moveRight).toBe(STICK_AXIS);

    bumper.pressed = false;
    readInput(0);
    bumper.pressed = true;

    expect(readInput(0).menuTabSteps).toBe(1);
  });

  test("a key sent on the window while blurred is read, and stays held on focus", () => {
    expect.hasAssertions();

    const target = createTarget();
    const { readInput } = createInput(target);
    target.dispatchEvent(new Event("blur"));
    target.dispatchEvent(Object.assign(new Event("keydown"), { code: KEY_CODE_FORWARD }));
    const blurredMoveForward = readInput(0).moveForward;
    target.dispatchEvent(new Event("focus"));
    const focusedMoveForward = readInput(0).moveForward;

    expect({ blurredMoveForward, focusedMoveForward }).toStrictEqual({ blurredMoveForward: 1, focusedMoveForward: 1 });
  });

  test("hears nothing once disposed", () => {
    expect.hasAssertions();

    const target = createTarget([{ axes: [STICK_AXIS], buttons: [] }]);
    const { dispose, press, readInput, setTouchStick, turn } = createInput(target);
    press(KEY_CODE_FORWARD);
    const state = readInput(0);
    dispose();
    target.dispatchEvent(Object.assign(new Event("keydown"), { code: KEY_CODE_FORWARD }));
    setTouchStick(STICK_AXIS, STICK_AXIS);
    turn(POINTER_MOVE, POINTER_MOVE);
    readInput(0);

    expect(state).toStrictEqual(createIdleInputState());
  });

  test("turns the look by the pointer's movement while it is locked, once a read", () => {
    expect.hasAssertions();

    const target = createTarget([], LOCKED_ELEMENT);
    const { readInput } = createInput(target);
    target.dispatchEvent(Object.assign(new Event("mousemove"), { movementX: POINTER_MOVE, movementY: 0 }));
    const { lookYaw } = readInput(0);

    expect({ lookYaw, next: readInput(0).lookYaw }).toStrictEqual({
      lookYaw: -POINTER_MOVE * MOUSE_LOOK_RADIANS_PER_PIXEL,
      next: 0,
    });
  });

  test("drops the first pointer move after the pointer locks, the browser's spurious jump", () => {
    expect.hasAssertions();

    const target = createTarget([], LOCKED_ELEMENT);
    const { readInput } = createInput(target);
    target.dispatchEvent(new Event("pointerlockchange"));
    target.dispatchEvent(Object.assign(new Event("mousemove"), { movementX: POINTER_MOVE * 100, movementY: 0 }));
    target.dispatchEvent(Object.assign(new Event("mousemove"), { movementX: POINTER_MOVE, movementY: 0 }));
    const { lookYaw } = readInput(0);

    expect(lookYaw).toBe(-POINTER_MOVE * MOUSE_LOOK_RADIANS_PER_PIXEL);
  });

  test("drops a single pointer move no hand could make in one event", () => {
    expect.hasAssertions();

    const target = createTarget([], LOCKED_ELEMENT);
    const { readInput } = createInput(target);
    target.dispatchEvent(Object.assign(new Event("mousemove"), { movementX: 0, movementY: 0 }));
    target.dispatchEvent(
      Object.assign(new Event("mousemove"), { movementX: MOUSE_LOOK_MAX_PIXELS_PER_EVENT + 1, movementY: 0 }),
    );

    expect(readInput(0).lookYaw).toBe(0);
  });

  test("moves by the touch controls: the key a button holds and the on-screen stick", () => {
    expect.hasAssertions();

    const input = createInput(createTarget());
    input.press(KEY_CODE_FORWARD);
    input.setTouchStick(STICK_AXIS, 0);
    const { moveForward, moveRight } = input.readInput(0);

    expect({ moveForward, moveRight }).toStrictEqual({ moveForward: 1, moveRight: STICK_AXIS });
  });

  test("presses an action for the one read after its key goes down, and holds it while the key stays down", () => {
    expect.hasAssertions();

    const target = createTarget();
    const { readInput } = createInput(target);
    target.dispatchEvent(Object.assign(new Event("keydown"), { code: "KeyM" }));
    const pressedActions = new Set(readInput(0).pressedActions);
    const { heldActions, pressedActions: nextPressedActions } = readInput(0);

    expect({ heldActions, nextPressedActions, pressedActions }).toStrictEqual({
      heldActions: new Set([InputAction.OpenMap]),
      nextPressedActions: new Set(),
      pressedActions: new Set([InputAction.OpenMap]),
    });
  });

  test("the F4 key presses no action, so no screen opens", () => {
    expect.hasAssertions();

    const target = createTarget();
    const { readInput } = createInput(target);
    target.dispatchEvent(Object.assign(new Event("keydown"), { code: "F4" }));

    expect(readInput(0).pressedActions).toStrictEqual(new Set());
  });

  test("presses a gamepad bumper's shortcut alone when a face button goes down under it", () => {
    expect.hasAssertions();

    const pressedButtons: GamepadButton[] = [GamepadButton.LeftBumper];
    const target = createTarget([
      {
        axes: [],
        get buttons() {
          return GAMEPAD_BUTTONS.map((button) => ({ pressed: pressedButtons.includes(button) }));
        },
      },
    ]);
    const { readInput } = createInput(target);
    readInput(0);
    pressedButtons.push(GamepadButton.FaceRight);

    expect(readInput(0).pressedActions).toStrictEqual(new Set([InputAction.QuickUseGadget]));
  });

  test("zooms by the wheel events since the last read", () => {
    expect.hasAssertions();

    const target = createTarget();
    const { readInput } = createInput(target);
    target.dispatchEvent(Object.assign(new Event("wheel"), { deltaY: POINTER_MOVE }));
    target.dispatchEvent(Object.assign(new Event("wheel"), { deltaY: POINTER_MOVE }));
    const { zoomSteps } = readInput(0);

    expect({ next: readInput(0).zoomSteps, zoomSteps }).toStrictEqual({ next: 0, zoomSteps: 2 });
  });

  test("leaves a key typed into a field to the field even if it repeats outside it", () => {
    expect.hasAssertions();

    const target = createTarget();
    const { readInput } = createInput(target);
    const event = createKeyEventFrom(FIELD_ELEMENT, "KeyM");
    target.dispatchEvent(event);
    target.dispatchEvent(Object.assign(new Event("keydown"), { code: "KeyM", repeat: true }));

    expect({ isDefaultPrevented: event.defaultPrevented, pressedActions: readInput(0).pressedActions }).toStrictEqual({
      isDefaultPrevented: false,
      pressedActions: new Set(),
    });

    target.dispatchEvent(Object.assign(new Event("keyup"), { code: "KeyM" }));
    target.dispatchEvent(Object.assign(new Event("keydown"), { code: "KeyM" }));

    expect(readInput(0).pressedActions.has(InputAction.OpenMap)).toBe(true);
  });

  test("a key composing text keeps its default and reaches no action", () => {
    expect.hasAssertions();

    const target = createTarget();
    const { readInput } = createInput(target);
    const event = Object.assign(new Event("keydown", { cancelable: true }), { code: "KeyM", isComposing: true });
    target.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(false);
    expect(readInput(0)).toStrictEqual(createIdleInputState());
  });

  test("moves by the first gamepad's left stick past its deadzone", () => {
    expect.hasAssertions();

    const target = createTarget([{ axes: [STICK_AXIS, -GAMEPAD_STICK_DEADZONE / 2], buttons: [] }]);
    const { readInput } = createInput(target);
    const { moveForward, moveRight } = readInput(0);

    expect({ moveForward, moveRight }).toStrictEqual({ moveForward: 0, moveRight: STICK_AXIS });
  });

  test("reads the directional pad as a menu's direction, and a bumper's press as one tab step", () => {
    expect.hasAssertions();

    const pressedButtons = new Set<GamepadButton>([GamepadButton.DirectionalPadRight, GamepadButton.RightBumper]);
    const target = createTarget([
      {
        axes: [],
        get buttons() {
          return GAMEPAD_BUTTONS.map((button) => ({ pressed: pressedButtons.has(button) }));
        },
      },
    ]);
    const { readInput } = createInput(target);
    const { menuDown, menuRight, menuTabSteps } = readInput(0);
    const heldRead = readInput(0);

    expect({
      heldMenuRight: heldRead.menuRight,
      heldTabSteps: heldRead.menuTabSteps,
      menuDown,
      menuRight,
      menuTabSteps,
    }).toStrictEqual({ heldMenuRight: 1, heldTabSteps: 0, menuDown: 0, menuRight: 1, menuTabSteps: 1 });
  });
});
