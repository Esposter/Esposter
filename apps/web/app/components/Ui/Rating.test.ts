// @vitest-environment happy-dom
import { mountInHost } from "#shared/test/mountInHost.test";
import UiRating from "#src/components/Ui/Rating.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { flushPromises } from "@vue/test-utils";
import { describe, expect, test, vi } from "vitest";

describe("uiRating", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const count = 5;
    const label = "label";
    const mountRating = (props: { firstStep?: number; isDisabled?: true; modelValue: number | string }) => {
      const onUpdateModelValue = vi.fn<(modelValue: number | string) => void>();
      const component = mountInHost(UiRating, {
        attachTo: document.body,
        props: {
          count,
          firstStep: 1,
          label,
          ...props,
          "onUpdate:modelValue": (modelValue: number | string) => {
            onUpdateModelValue(modelValue);
            return component.setProps({ modelValue });
          },
        },
        slots: { mark: ({ isOn, value }) => h("i", { "data-filled": String(isOn), "data-value": value }) },
      });
      return { component, onUpdateModelValue };
    };
    const getFilled = (component: ReturnType<typeof mountRating>["component"]) =>
      component.findAll("i").map((mark) => mark.attributes("data-filled") === "true");

    test("is a named radio group with a step for each count, each named by its number", async () => {
      expect.hasAssertions();

      const { component } = mountRating({ modelValue: "" });
      await flushPromises();
      const steps = component.findAll('[role="radio"]');

      expect(component.get('[role="radiogroup"]').attributes("aria-label")).toBe(label);
      expect(steps.map((step) => step.attributes("aria-label"))).toStrictEqual(["1", "2", "3", "4", "5"]);
    });

    test("a scale starting at zero with nothing chosen fills no step", async () => {
      expect.hasAssertions();

      const { component } = mountRating({ firstStep: 0, modelValue: "" });
      await flushPromises();

      expect(component.findAll('[role="radio"]').map((step) => step.attributes("aria-label"))).toStrictEqual([
        "0",
        "1",
        "2",
        "3",
        "4",
      ]);
      expect(getFilled(component)).toStrictEqual([false, false, false, false, false]);
    });

    test("fills the steps up to the one under the pointer until the pointer leaves", async () => {
      expect.hasAssertions();

      const { component } = mountRating({ modelValue: 2 });
      await flushPromises();
      await component.findAll('[role="radio"]')[3]?.trigger("pointerenter");
      const previewed = getFilled(component);
      await component.get('[role="radiogroup"]').trigger("pointerleave");

      expect(previewed).toStrictEqual([true, true, true, true, false]);
      expect(getFilled(component)).toStrictEqual([true, true, false, false, false]);
    });

    test("chooses a step by a click and moves the choice by the arrows", async () => {
      expect.hasAssertions();

      const { component, onUpdateModelValue } = mountRating({ modelValue: 1 });
      await flushPromises();
      await component.findAll('[role="radio"]')[3]?.trigger("click");
      await component.findAll('[role="radio"]')[3]?.trigger("keydown", { key: "ArrowRight" });
      await flushPromises();

      expect(onUpdateModelValue.mock.calls).toStrictEqual([[4], [5]]);
    });

    test("ends its hover preview when a key moves the choice, so the steps show the choice it moved to", async () => {
      expect.hasAssertions();

      const { component, onUpdateModelValue } = mountRating({ modelValue: 2 });
      await flushPromises();
      await component.findAll('[role="radio"]')[3]?.trigger("pointerenter");
      await component.findAll('[role="radio"]')[1]?.trigger("keydown", { key: "ArrowRight" });
      await flushPromises();

      expect(onUpdateModelValue).toHaveBeenCalledExactlyOnceWith(3);
      expect(getFilled(component)).toStrictEqual([true, true, true, false, false]);
    });

    test("neither changes its choice nor previews a step while disabled", async () => {
      expect.hasAssertions();

      const { component, onUpdateModelValue } = mountRating({ isDisabled: true, modelValue: 2 });
      await flushPromises();
      await component.findAll('[role="radio"]')[3]?.trigger("click");
      await component.findAll('[role="radio"]')[3]?.trigger("pointerenter");

      expect(onUpdateModelValue).not.toHaveBeenCalled();
      expect(getFilled(component)).toStrictEqual([true, true, false, false, false]);
    });

    test("puts what a call site passes on the group's own element", async () => {
      expect.hasAssertions();

      const attribute = "aria-invalid";
      const component = mountInHost(UiRating, {
        attrs: { [attribute]: "true" },
        props: { count, firstStep: 1, label, modelValue: "" },
        slots: { mark: () => h("i") },
      });
      await flushPromises();

      expect(component.get('[role="radiogroup"]').attributes(attribute)).toBe("true");
    });
  });
});
