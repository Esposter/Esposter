// @vitest-environment happy-dom
import { mountInHost } from "#shared/test/mountInHost.test";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import UiToggleGroup from "#src/components/Ui/ToggleGroup.vue";
import { UiStyles } from "#src/models/ui/UiStyle";
import { flushPromises } from "@vue/test-utils";
import { describe, expect, test, vi } from "vitest";

describe("uiToggleGroup", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const label = "label";
    const items = [
      { title: "a", value: "a" },
      { title: "b", value: "b" },
    ];
    const mountToggleGroup = () => {
      const component = mountInHost(UiToggleGroup<string>, {
        attachTo: document.body,
        props: {
          items,
          label,
          modelValue: "a",
          "onUpdate:modelValue": (newModelValue: string) => component.setProps({ modelValue: newModelValue }),
        },
      });
      return component;
    };

    test("is a named radio group with only its choice in the tab order", async () => {
      expect.hasAssertions();

      const component = mountToggleGroup();
      await flushPromises();
      const [first, second] = component.findAll('[role="radio"]');

      expect(component.get('[role="radiogroup"]').attributes("aria-label")).toBe(label);
      expect(first?.attributes("aria-checked")).toBe("true");
      expect(first?.attributes("tabindex")).toBe("0");
      expect(second?.attributes("aria-checked")).toBe("false");
      expect(second?.attributes("tabindex")).toBe("-1");
    });

    test("moves its choice by click and by the arrows", async () => {
      expect.hasAssertions();

      const component = mountToggleGroup();
      await flushPromises();
      const [first, second] = component.findAll('[role="radio"]');
      await second?.trigger("click");

      expect(second?.attributes("aria-checked")).toBe("true");

      await second?.trigger("keydown", { key: "ArrowLeft" });
      await flushPromises();

      expect(first?.attributes("aria-checked")).toBe("true");
    });

    test("names an icon-only choice by its title, drawn as its mark alone", async () => {
      expect.hasAssertions();

      const icon = "i-mdi:close";
      const component = mountInHost(UiToggleGroup<string>, {
        props: { isIconOnly: true, items: [{ icon, title: "a", value: "a" }], label, modelValue: "a" },
      });
      await flushPromises();
      const choice = component.get('[role="radio"]');

      expect(choice.attributes("aria-label")).toBe("a");
      expect(choice.text()).toBe("");
      expect(choice.find(`[class~="${icon}"]`).exists()).toBe(true);
    });

    test("puts what a call site passes on the group's own element", async () => {
      expect.hasAssertions();

      const attribute = "a";
      const component = mountInHost(UiToggleGroup<string>, {
        attrs: { [attribute]: "" },
        props: { items, label, modelValue: "a" },
      });
      await flushPromises();

      expect(component.get('[role="radiogroup"]').attributes(attribute)).toBe("");
    });

    test("holds a disabled choice, which a click does not choose", async () => {
      expect.hasAssertions();

      const onUpdateModelValue = vi.fn<(modelValue: string) => void>();
      const component = mountInHost(UiToggleGroup<string>, {
        props: {
          items: [
            { title: "a", value: "a" },
            { isDisabled: true, title: "b", value: "b" },
          ],
          label,
          modelValue: "a",
          "onUpdate:modelValue": onUpdateModelValue,
        },
      });
      await flushPromises();
      const second = component.findAll('[role="radio"]')[1];
      await second?.trigger("click");

      expect(onUpdateModelValue).not.toHaveBeenCalled();
      expect(second?.attributes("aria-disabled")).toBe("true");
    });

    test("describes a choice by its description", async () => {
      expect.hasAssertions();

      const description = "a";
      const component = mountInHost(UiToggleGroup<string>, {
        props: {
          items: [
            { title: "a", value: "a" },
            { description, isDisabled: true, title: "b", value: "b" },
          ],
          label,
          modelValue: "a",
        },
      });
      await flushPromises();
      const second = component.findAll('[role="radio"]')[1];

      expect(component.get(`#${second?.attributes("aria-describedby")}`).text()).toBe(description);
    });

    test("holds a disabled group, which a click does not choose and which is drawn faded", async () => {
      expect.hasAssertions();

      const onUpdateModelValue = vi.fn<(modelValue: string) => void>();
      const component = mountInHost(UiToggleGroup<string>, {
        props: { isDisabled: true, items, label, modelValue: "a", "onUpdate:modelValue": onUpdateModelValue },
      });
      await flushPromises();
      await component.findAll('[role="radio"]')[1]?.trigger("click");

      expect(onUpdateModelValue).not.toHaveBeenCalled();
      expect(component.get('[role="radiogroup"]').classes()).toContain("op-disabled");
    });

    test("chooses a number as it does a string", async () => {
      expect.hasAssertions();

      const onUpdateModelValue = vi.fn<(modelValue: number) => void>();
      const component = mountInHost(UiToggleGroup<number>, {
        props: {
          items: [0, 1].map((value) => ({ title: String(value), value })),
          label,
          modelValue: 0,
          "onUpdate:modelValue": onUpdateModelValue,
        },
      });
      await flushPromises();
      await component.findAll('[role="radio"]')[1]?.trigger("click");

      expect(onUpdateModelValue).toHaveBeenCalledExactlyOnceWith(1);
    });
  });
});
