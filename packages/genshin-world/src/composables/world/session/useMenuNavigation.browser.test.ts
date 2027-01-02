import { useMenuNavigation } from "#src/composables/world/session/useMenuNavigation";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { MENU_PRESSED_ATTRIBUTE } from "#src/services/menu/constants";
import { FRAME } from "#src/store/session/constants.test";
import { useWorldFrameStore } from "#src/store/session/frame";
import { useWorldScreenStore } from "#src/store/session/screen";
import { setupPinia } from "#src/store/session/setupPinia.test";
import { createIdleInputState, InputAction } from "genshin-engine";
import { INTERACTION_PRESS_MS } from "genshin-interface/constants";
import { describe, expect, onTestFinished, test, vi } from "vitest";
import { effectScope, nextTick, shallowRef } from "vue";

const pressMenuButton = async () => {
  const worldScreenStore = useWorldScreenStore();
  worldScreenStore.screenKind = ScreenKind.Map;
  const worldFrameStore = useWorldFrameStore();
  const { stepFrame } = worldFrameStore;
  const root = document.createElement("div");
  const button = document.createElement("button");
  const other = document.createElement("button");
  const click = vi.fn<() => void>();
  button.addEventListener("click", click);
  root.append(button, other);
  document.body.append(root);
  const scope = effectScope();
  onTestFinished(() => {
    scope.stop();
    root.remove();
    vi.useRealTimers();
  });
  const inputState = { ...createIdleInputState(), pressedActions: new Set([InputAction.Confirm]) };
  worldFrameStore.start(
    () => inputState,
    () => false,
  );
  scope.run(() => {
    useMenuNavigation(shallowRef(root));
  });
  await nextTick();
  button.focus();
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  stepFrame(FRAME);
  return { button, click, other, scope, stepFrame, worldScreenStore };
};

describe(useMenuNavigation, () => {
  setupPinia();

  test("shows a pending press and clicks once even if confirm repeats", async () => {
    expect.hasAssertions();

    const { button, click, stepFrame } = await pressMenuButton();
    stepFrame(FRAME);

    expect(button.hasAttribute(MENU_PRESSED_ATTRIBUTE)).toBe(true);
    expect(click).not.toHaveBeenCalled();

    vi.advanceTimersByTime(INTERACTION_PRESS_MS);

    expect(button.hasAttribute(MENU_PRESSED_ATTRIBUTE)).toBe(false);
    expect(click).toHaveBeenCalledTimes(1);
  });

  test.each([
    [
      "the focus moves",
      ({ other }) => {
        other.focus();
      },
    ],
    [
      "the window loses focus",
      () => {
        window.dispatchEvent(new Event("blur"));
      },
    ],
    [
      "the pointer takes over",
      ({ button }) => {
        button.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
      },
    ],
    [
      "the menu changes",
      ({ worldScreenStore }) => {
        worldScreenStore.screenKind = ScreenKind.Quests;
      },
    ],
    [
      "the session ends",
      ({ scope }) => {
        scope.stop();
      },
    ],
  ] satisfies [string, (menu: Awaited<ReturnType<typeof pressMenuButton>>) => void][])(
    "discards a pending press when %s",
    async (_description, interrupt) => {
      expect.hasAssertions();

      const menu = await pressMenuButton();
      interrupt(menu);
      await nextTick();

      const isPressed = menu.button.hasAttribute(MENU_PRESSED_ATTRIBUTE);
      vi.advanceTimersByTime(INTERACTION_PRESS_MS);

      expect(menu.click).not.toHaveBeenCalled();
      expect(isPressed).toBe(false);
    },
  );
});
