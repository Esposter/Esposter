import type { InputState } from "genshin-engine";
import type { Ref } from "vue";

import { MenuDirection } from "#src/models/menu/MenuDirection";
import { WorldFrameSlot } from "#src/models/world/WorldFrameSlot";
import {
  LIST_SCREEN_TAB_STEP_EVENT,
  MENU_FOCUSABLE_SELECTOR,
  MENU_PRESSED_ATTRIBUTE,
  MENU_REPEAT_DELAY_SECONDS,
  MENU_REPEAT_INTERVAL_SECONDS,
} from "#src/services/menu/constants";
import { findMenuFocusTarget } from "#src/services/menu/findMenuFocusTarget";
import { ScreenKindBehaviourMap } from "#src/services/screen/ScreenKindBehaviourMap";
import { useWorldFrameStore } from "#src/store/session/frame";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useEventListener, useTimeoutFn } from "@vueuse/core";
import { InputAction } from "genshin-engine";
import { INTERACTION_PRESS_MS } from "genshin-interface/constants";
import { storeToRefs } from "pinia";
import { onScopeDispose, watch } from "vue";

// The direction the directional pad or the stick holds, the axis held further winning, or undefined when both rest
const getMenuDirection = ({ menuDown, menuRight }: InputState): MenuDirection | undefined => {
  if (menuDown === 0 && menuRight === 0) return undefined;
  if (Math.abs(menuRight) >= Math.abs(menuDown)) return menuRight > 0 ? MenuDirection.Right : MenuDirection.Left;
  return menuDown > 0 ? MenuDirection.Down : MenuDirection.Up;
};
// The menus over the world, which are its held screens, are walked with the gamepad: its directional pad and left stick
// Move the focus to the nearest control that way, a held direction repeating at a steady pace. Its bumpers step the
// Tabs a list screen has, and its east face button presses the focused control, as the game binds Confirm. A menu
// Takes the focus as it opens, on its first control, unless one of its controls has it already
export const useMenuNavigation = ({
  inputState,
  root,
}: {
  inputState: InputState;
  root: Readonly<Ref<HTMLElement | null>>;
}) => {
  const worldFrameStore = useWorldFrameStore();
  const { register } = worldFrameStore;
  const worldScreenStore = useWorldScreenStore();
  const { screenKind } = storeToRefs(worldScreenStore);
  // Whether the last input was the pointer's, which a control focused for it draws no ring for
  let isPointerInput = false;
  // The direction the pad holds, the seconds it has been held and the time of its next repeat
  let heldDirection: MenuDirection | undefined;
  let heldSeconds = 0;
  let nextRepeatSeconds = 0;
  const checkIsMenuOpen = (): boolean => ScreenKindBehaviourMap[screenKind.value].isHeld;
  // A control inside an inert part of the page cannot take the focus, so it is left out
  const getFocusables = (): HTMLElement[] => {
    if (!root.value) return [];
    return [...root.value.querySelectorAll<HTMLElement>(MENU_FOCUSABLE_SELECTOR)].filter(
      (element) => element.getClientRects().length > 0 && element.closest("[inert]") === null,
    );
  };
  const moveFocus = (direction: MenuDirection) => {
    const focusables = getFocusables();
    const focusedElement = window.document.activeElement;
    const fromIndex = focusedElement instanceof HTMLElement ? focusables.indexOf(focusedElement) : -1;
    if (fromIndex === -1) focusables[0]?.focus({ focusVisible: true });
    else {
      const targetIndex = findMenuFocusTarget(
        focusables.map((element) => element.getBoundingClientRect()),
        fromIndex,
        direction,
      );
      if (targetIndex !== undefined) focusables[targetIndex]?.focus({ focusVisible: true });
    }
  };
  // Only the control that started the press can finish it. Release its pressed look as soon as it loses focus.
  let pressedElement: HTMLElement | undefined;
  const { start: startPress, stop: stopPress } = useTimeoutFn(
    () => {
      const element = pressedElement;
      cancelPress();
      if (element && window.document.activeElement === element && root.value?.contains(element) && checkIsMenuOpen())
        element.click();
    },
    INTERACTION_PRESS_MS,
    { immediate: false },
  );
  const cancelPress = () => {
    stopPress();
    pressedElement?.removeAttribute(MENU_PRESSED_ATTRIBUTE);
    pressedElement = undefined;
  };
  const pressFocused = () => {
    const focusedElement = window.document.activeElement;
    if (
      !pressedElement &&
      focusedElement instanceof HTMLElement &&
      root.value?.contains(focusedElement) &&
      !focusedElement.hasAttribute(MENU_PRESSED_ATTRIBUTE)
    ) {
      focusedElement.setAttribute(MENU_PRESSED_ATTRIBUTE, "");
      pressedElement = focusedElement;
      startPress();
    }
  };
  // The timer stops with the scope by itself, and the pressed look is let go here
  onScopeDispose(cancelPress);
  // Capture both the focused control's blur and the window's own blur.
  useEventListener("blur", cancelPress, true);
  watch(
    screenKind,
    () => {
      cancelPress();
      if (!checkIsMenuOpen() || root.value?.contains(window.document.activeElement)) return;
      getFocusables()[0]?.focus({ focusVisible: !isPointerInput });
    },
    { flush: "post" },
  );
  useEventListener("pointerdown", () => {
    cancelPress();
    isPointerInput = true;
  });
  useEventListener("keydown", () => {
    isPointerInput = false;
  });
  const stepMenuNavigation = (deltaSeconds: number) => {
    // The reads only the pad makes, its directions, its bumpers, its Confirm and the Start that opens the Paimon
    // Menu, make the last input the pad's
    const isPadInput =
      inputState.menuDown !== 0 ||
      inputState.menuRight !== 0 ||
      inputState.menuTabSteps !== 0 ||
      inputState.pressedActions.has(InputAction.Confirm) ||
      inputState.pressedActions.has(InputAction.OpenPaimonMenu);
    if (isPadInput) isPointerInput = false;
    if (!checkIsMenuOpen()) {
      heldDirection = undefined;
      return;
    }
    if (inputState.menuTabSteps !== 0)
      window.dispatchEvent(new CustomEvent(LIST_SCREEN_TAB_STEP_EVENT, { detail: inputState.menuTabSteps }));
    if (inputState.pressedActions.has(InputAction.Confirm)) pressFocused();
    const direction = getMenuDirection(inputState);
    if (direction === undefined) heldDirection = undefined;
    else if (direction === heldDirection) {
      heldSeconds += deltaSeconds;
      if (heldSeconds >= nextRepeatSeconds) {
        nextRepeatSeconds += MENU_REPEAT_INTERVAL_SECONDS;
        moveFocus(direction);
      }
    } else {
      heldDirection = direction;
      heldSeconds = 0;
      nextRepeatSeconds = MENU_REPEAT_DELAY_SECONDS;
      moveFocus(direction);
    }
  };
  register(WorldFrameSlot.MenuNavigation, ({ delta }) => {
    stepMenuNavigation(delta);
  });
};
