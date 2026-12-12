// @vitest-environment happy-dom
import { mountInHost } from "#shared/test/mountInHost.test";
import UiResizeHandle from "#src/components/Ui/ResizeHandle.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { RESIZE_HANDLE_KEYBOARD_STEP } from "#src/services/ui/constants";
import { describe, expect, test, vi } from "vitest";

describe("uiResizeHandle", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const label = "label";
    const min = 0;
    const max = RESIZE_HANDLE_KEYBOARD_STEP * 2;
    const modelValue = RESIZE_HANDLE_KEYBOARD_STEP;

    test("is a vertical separator named by its label that says the width and its range", () => {
      expect.hasAssertions();

      const separator = mountInHost(UiResizeHandle, { props: { label, max, min, modelValue } }).get(
        '[role="separator"]',
      );

      expect(separator.attributes("aria-label")).toBe(label);
      expect(separator.attributes("aria-orientation")).toBe("vertical");
      expect(separator.attributes("aria-valuemax")).toBe(String(max));
      expect(separator.attributes("aria-valuemin")).toBe(String(min));
      expect(separator.attributes("aria-valuenow")).toBe(String(modelValue));
      expect(separator.attributes("tabindex")).toBe("0");
    });

    test.each([
      ["ArrowRight", false, max],
      ["ArrowLeft", false, min],
      ["ArrowRight", true, min],
      ["End", false, max],
      ["Home", false, min],
    ])("steps on %s, reversed %s, to %d", async (key, isReversed, expectedWidth) => {
      expect.hasAssertions();

      const onUpdateModelValue = vi.fn<(modelValue: number) => void>();
      const component = mountInHost(UiResizeHandle, {
        props: {
          isReversed: isReversed || undefined,
          label,
          max,
          min,
          modelValue,
          "onUpdate:modelValue": onUpdateModelValue,
        },
      });
      await component.get('[role="separator"]').trigger("keydown", { key });

      expect(onUpdateModelValue).toHaveBeenCalledExactlyOnceWith(expectedWidth);
    });

    test.each([
      ["ArrowDown", false, max],
      ["ArrowUp", false, min],
      ["ArrowUp", true, max],
    ])("sizes a height on %s, reversed %s, to %d", async (key, isReversed, expectedHeight) => {
      expect.hasAssertions();

      const onUpdateModelValue = vi.fn<(modelValue: number) => void>();
      const component = mountInHost(UiResizeHandle, {
        props: {
          isReversed: isReversed || undefined,
          isVertical: true,
          label,
          max,
          min,
          modelValue,
          "onUpdate:modelValue": onUpdateModelValue,
        },
      });
      const separator = component.get('[role="separator"]');
      await separator.trigger("keydown", { key });

      expect(separator.attributes("aria-orientation")).toBe("horizontal");
      expect(onUpdateModelValue).toHaveBeenCalledExactlyOnceWith(expectedHeight);
    });

    test("follows a drag along the height when vertical", async () => {
      expect.hasAssertions();

      const onUpdateModelValue = vi.fn<(modelValue: number) => void>();
      const component = mountInHost(UiResizeHandle, {
        props: { isVertical: true, label, max, min, modelValue, "onUpdate:modelValue": onUpdateModelValue },
      });
      const separator = component.get('[role="separator"]');
      await separator.trigger("pointerdown", { clientX: 0, clientY: 0 });
      await separator.trigger("pointermove", { clientX: 0, clientY: max });

      expect(onUpdateModelValue).toHaveBeenCalledExactlyOnceWith(max);
    });

    test("follows a drag, held to its range", async () => {
      expect.hasAssertions();

      const onUpdateModelValue = vi.fn<(modelValue: number) => void>();
      const component = mountInHost(UiResizeHandle, {
        props: { label, max, min, modelValue, "onUpdate:modelValue": onUpdateModelValue },
      });
      const separator = component.get('[role="separator"]');
      await separator.trigger("pointerdown", { clientX: 0 });
      await separator.trigger("pointermove", { clientX: max });

      expect(onUpdateModelValue).toHaveBeenCalledExactlyOnceWith(max);
    });

    test("follows a drag in whole pixels", async () => {
      expect.hasAssertions();

      const onUpdateModelValue = vi.fn<(modelValue: number) => void>();
      const component = mountInHost(UiResizeHandle, {
        props: { label, max, min, modelValue, "onUpdate:modelValue": onUpdateModelValue },
      });
      const separator = component.get('[role="separator"]');
      await separator.trigger("pointerdown", { clientX: 0 });
      await separator.trigger("pointermove", { clientX: 0.5 });

      expect(onUpdateModelValue).toHaveBeenCalledExactlyOnceWith(modelValue + 1);
    });

    test("follows only the pointer that started the drag", async () => {
      expect.hasAssertions();

      const onUpdateModelValue = vi.fn<(modelValue: number) => void>();
      const component = mountInHost(UiResizeHandle, {
        props: { label, max, min, modelValue, "onUpdate:modelValue": onUpdateModelValue },
      });
      const separator = component.get('[role="separator"]');
      await separator.trigger("pointerdown", { clientX: 0, pointerId: 1 });
      await separator.trigger("pointerdown", { clientX: max, pointerId: 2 });
      await separator.trigger("pointermove", { clientX: min, pointerId: 2 });
      await separator.trigger("pointerup", { pointerId: 2 });
      await separator.trigger("pointermove", { clientX: max, pointerId: 1 });

      expect(onUpdateModelValue).toHaveBeenCalledExactlyOnceWith(max);
    });
  });
});
