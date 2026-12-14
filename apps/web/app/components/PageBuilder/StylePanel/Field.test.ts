// @vitest-environment happy-dom
import { mountInHost } from "#shared/test/mountInHost.test";
import UiStyleField from "#src/components/PageBuilder/StylePanel/Field.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { STYLE_BORDER_WIDTH_UNITS } from "#src/services/pageBuilder/constants";
import { flushPromises } from "@vue/test-utils";
import { afterEach, describe, expect, test, vi } from "vitest";

describe("pageBuilderStylePanelField", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    afterEach(() => {
      vi.unstubAllGlobals();
    });

    test("a supported value is saved", async () => {
      expect.hasAssertions();

      vi.stubGlobal("CSS", { supports: () => true });
      const onUpdateModelValue = vi.fn<(modelValue: string) => void>();
      const component = mountInHost(UiStyleField, {
        props: { label: "a", modelValue: "", "onUpdate:modelValue": onUpdateModelValue, property: "color" },
      });

      await component.get("input").setValue("red");

      expect(onUpdateModelValue).toHaveBeenCalledExactlyOnceWith("red");
    });

    test("an unsupported style value stays in its field unsaved", async () => {
      expect.hasAssertions();

      vi.stubGlobal("CSS", { supports: () => false });
      const onUpdateModelValue = vi.fn<(modelValue: string) => void>();
      const component = mountInHost(UiStyleField, {
        props: { label: "a", modelValue: "red", "onUpdate:modelValue": onUpdateModelValue, property: "color" },
      });

      await component.get("input").setValue("a");

      expect(onUpdateModelValue).not.toHaveBeenCalled();
      expect((component.get("input").element as HTMLInputElement).value).toBe("a");
    });

    test("the arrows step a length by one and Shift by ten, keeping its unit", async () => {
      expect.hasAssertions();

      vi.stubGlobal("CSS", { supports: () => true });
      const onUpdateModelValue = vi.fn<(modelValue: string) => void>();
      const component = mountInHost(UiStyleField, {
        props: { label: "a", modelValue: "10rem", "onUpdate:modelValue": onUpdateModelValue, property: "width" },
      });

      await component.get("input").trigger("keydown", { key: "ArrowUp" });
      await component.get("input").trigger("keydown", { key: "ArrowDown", shiftKey: true });

      expect(onUpdateModelValue.mock.calls).toStrictEqual([["11rem"], ["1rem"]]);
    });

    test("the arrows step a decimal length without float noise", async () => {
      expect.hasAssertions();

      vi.stubGlobal("CSS", { supports: () => true });
      const onUpdateModelValue = vi.fn<(modelValue: string) => void>();
      const component = mountInHost(UiStyleField, {
        props: { label: "a", modelValue: "0.14rem", "onUpdate:modelValue": onUpdateModelValue, property: "width" },
      });

      await component.get("input").trigger("keydown", { key: "ArrowUp" });

      expect(onUpdateModelValue).toHaveBeenCalledExactlyOnceWith("1.14rem");
    });

    test("a length with no number has its unit select disabled until a number is typed", async () => {
      expect.hasAssertions();

      vi.stubGlobal("CSS", { supports: () => true });
      const component = mountInHost(UiStyleField, { props: { label: "a", modelValue: "", property: "width" } });

      expect(component.get('[role="combobox"]').attributes("aria-disabled")).toBe("true");

      await component.get("input").setValue("2");

      expect(component.get('[role="combobox"]').attributes("aria-disabled")).toBe("false");
    });

    test("a cleared number keeps the length's unit for the next number", async () => {
      expect.hasAssertions();

      vi.stubGlobal("CSS", { supports: () => true });
      const onUpdateModelValue = vi.fn<(modelValue: string) => void>();
      const component = mountInHost(UiStyleField, {
        props: { label: "a", modelValue: "10rem", "onUpdate:modelValue": onUpdateModelValue, property: "width" },
      });

      await component.get("input").setValue("");
      await component.get("input").setValue("5");

      expect(onUpdateModelValue.mock.calls).toStrictEqual([[""], ["5rem"]]);
    });

    test("a style value with a brace is refused", async () => {
      expect.hasAssertions();

      vi.stubGlobal("CSS", { supports: () => true });
      const onUpdateModelValue = vi.fn<(modelValue: string) => void>();
      const component = mountInHost(UiStyleField, {
        props: { label: "a", modelValue: "red", "onUpdate:modelValue": onUpdateModelValue, property: "color" },
      });

      await component.get("input").setValue("red} body { display: none");

      expect(onUpdateModelValue).not.toHaveBeenCalled();
      expect((component.get("input").element as HTMLInputElement).value).toBe("red} body { display: none");
    });

    // Clearing a keyword leaves a draft that is a length, which would swap the text field for the number field
    // And drop the caret, so the text field holds until focus leaves it
    test("a keyword cleared to empty keeps its text field focused", async () => {
      expect.hasAssertions();

      vi.stubGlobal("CSS", { supports: () => true });
      const component = mountInHost(UiStyleField, {
        attachTo: document.body,
        props: { label: "a", modelValue: "auto", property: "width" },
      });
      const input = component.get("input");
      (input.element as HTMLInputElement).focus();

      await input.setValue("");

      expect(document.activeElement).toBe(input.element);

      component.unmount();
    });

    test("a border's width offers every length unit but the percentage", async () => {
      expect.hasAssertions();

      // Opening the select highlights its option by an id run through CSS.escape, which this stub replaces, so the stub
      // Carries it: the option ids are plain unit names, which need no escaping
      vi.stubGlobal("CSS", { escape: (value: string) => value, supports: () => true });
      const component = mountInHost(UiStyleField, {
        props: { label: "a", modelValue: "2px", property: "border-width" },
      });

      await component.get('[role="combobox"]').trigger("click");
      await flushPromises();

      expect(
        component
          .findAll('[role="option"]')
          .map((option) => ({ title: option.text(), value: option.attributes("data-id") })),
      ).toStrictEqual(STYLE_BORDER_WIDTH_UNITS.map((lengthUnit) => ({ title: lengthUnit, value: lengthUnit })));
    });
  });
});
