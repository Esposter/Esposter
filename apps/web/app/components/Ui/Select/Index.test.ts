// @vitest-environment happy-dom
import type { UiSelectItem } from "#src/models/ui/UiSelectItem";

import { mountInHost } from "#shared/test/mountInHost.test";
import UiSelect from "#src/components/Ui/Select/Index.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { flushPromises } from "@vue/test-utils";
import { describe, expect, test, vi } from "vitest";

describe("uiSelect", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const items: UiSelectItem<string>[] = [
      { icon: "", title: "Default", value: "default" },
      { icon: "", title: "Plan", value: "plan" },
      { icon: "", title: "Accept edits", value: "acceptEdits" },
      { icon: "", title: "Auto", value: "auto" },
    ];
    const label = "label";
    const mountSelect = async () => {
      const onUpdateModelValue = vi.fn<(modelValue: string | string[]) => void>();
      const component = mountInHost(UiSelect, {
        attachTo: document.body,
        props: { items, label, modelValue: "plan", "onUpdate:modelValue": onUpdateModelValue },
      });
      const activator = component.get('[role="combobox"]');
      await activator.trigger("keydown", { key: "ArrowDown" });
      await flushPromises();
      const press = async (key: string) => {
        await activator.trigger("keydown", { key });
        await flushPromises();
        const highlightedId = activator.attributes("aria-activedescendant");
        return highlightedId ? document.getElementById(highlightedId)?.textContent.trim() : undefined;
      };
      return { activator, component, onUpdateModelValue, press };
    };

    test("shows the selected title on a trigger named by its label", () => {
      expect.hasAssertions();

      const component = mountInHost(UiSelect, { props: { items, label, modelValue: "plan" } });
      const activator = component.get('[role="combobox"]');

      expect(activator.text()).toBe("Plan");
      expect(activator.attributes("aria-label")).toBe(label);
      expect(activator.attributes("aria-haspopup")).toBe("listbox");
    });

    test("shows its placeholder muted in place of its label while nothing is chosen", () => {
      expect.hasAssertions();

      const placeholder = "a";
      const component = mountInHost(UiSelect, { props: { items, label, modelValue: "", placeholder } });
      const activator = component.get('[role="combobox"]');

      expect(activator.text()).toBe(placeholder);
      expect(activator.get(".text-muted").text()).toBe(placeholder);
    });

    test("lists only its choices, never the placeholder", async () => {
      expect.hasAssertions();

      const component = mountInHost(UiSelect, {
        attachTo: document.body,
        props: { items, label, modelValue: "", placeholder: "a" },
      });
      await component.get('[role="combobox"]').trigger("keydown", { key: "ArrowDown" });
      await flushPromises();

      expect(component.findAll('[role="option"]')).toHaveLength(items.length);
    });

    test("passes what a call site sets, such as an invalid mark, on its trigger", () => {
      expect.hasAssertions();

      const component = mountInHost(UiSelect, {
        attrs: { "aria-invalid": "true" },
        props: { items, label, modelValue: "" },
      });

      expect(component.get('[role="combobox"]').attributes("aria-invalid")).toBe("true");
    });

    test("keeps no mark column on a trigger whose chosen option carries no mark", () => {
      expect.hasAssertions();

      const component = mountInHost(UiSelect, { props: { items, label, modelValue: "plan" } });
      const activator = component.get('[role="combobox"]');

      expect(activator.element.firstElementChild?.textContent.trim()).toBe("Plan");
    });

    test("draws the chosen option's mark on the trigger", () => {
      expect.hasAssertions();

      const marked: UiSelectItem<string>[] = [{ icon: "i-test-plan", title: "Plan", value: "plan" }];
      const component = mountInHost(UiSelect, { props: { items: marked, label, modelValue: "plan" } });
      const activator = component.get('[role="combobox"]');

      expect(activator.element.querySelector(".i-test-plan")).not.toBeNull();
    });

    test("keeps the mark column on a trigger whose chosen option has an empty image, the title's first letter", () => {
      expect.hasAssertions();

      const lettered: UiSelectItem<string>[] = [{ image: "", title: "Room", value: "room" }];
      const component = mountInHost(UiSelect, { props: { items: lettered, label, modelValue: "room" } });
      const activator = component.get('[role="combobox"]');

      expect(activator.element.firstElementChild?.textContent.trim()).toBe("R");
    });

    test("opens onto the selected option, walks by arrow, Home and End, and jumps by a title's first letters", async () => {
      expect.hasAssertions();

      const { activator, press } = await mountSelect();

      expect(activator.attributes("aria-expanded")).toBe("true");
      await expect(press("ArrowDown")).resolves.toBe("Accept edits");
      await expect(press("End")).resolves.toBe("Auto");
      await expect(press("Home")).resolves.toBe("Default");
      await expect(press("a")).resolves.toBe("Accept edits");
      await expect(press("a")).resolves.toBe("Auto");
    });

    test("selects the highlighted option on Enter and marks it selected", async () => {
      expect.hasAssertions();

      const { activator, component, onUpdateModelValue, press } = await mountSelect();
      await press("End");
      await press("Enter");

      expect(onUpdateModelValue).toHaveBeenCalledExactlyOnceWith("auto");
      expect(activator.attributes("aria-expanded")).toBe("false");
      expect(component.get('[aria-selected="true"]').text()).toBe("Auto");
    });

    // On touch the browser's light dismiss closes the list between the press and the click on its trigger
    test("opens on a tap and closes on the next, even once light dismiss closed it before the click", async () => {
      expect.hasAssertions();

      const component = mountInHost(UiSelect, { attachTo: document.body, props: { items, label, modelValue: "plan" } });
      const activator = component.get('[role="combobox"]');
      const tap = async (isLightDismissed: boolean) => {
        await activator.trigger("pointerdown");
        if (isLightDismissed)
          component
            .get('[role="listbox"]')
            .element.dispatchEvent(Object.assign(new Event("toggle"), { newState: "closed", oldState: "open" }));
        await activator.trigger("click");
        await flushPromises();
      };
      await tap(false);

      expect(activator.attributes("aria-expanded")).toBe("true");

      await tap(true);

      expect(activator.attributes("aria-expanded")).toBe("false");
    });

    test.each([
      [[], label],
      [["plan"], "Plan"],
      [["plan", "auto"], "Plan, Auto"],
      [["default", "plan", "acceptEdits", "auto"], "4 selected"],
    ])("holding %j, shows the chosen titles on its trigger, or how many past a few", (modelValue, title) => {
      expect.hasAssertions();

      const component = mountInHost(UiSelect, { props: { items, label, modelValue } });

      expect(component.get('[role="combobox"]').text()).toBe(title);
    });

    test("bound to several choices, is a multiselectable listbox that toggles its options and stays open", async () => {
      expect.hasAssertions();

      const onUpdateModelValue = vi.fn<(modelValue: string | string[]) => void>();
      const component = mountInHost(UiSelect, {
        attachTo: document.body,
        props: {
          items,
          label,
          modelValue: ["plan"],
          "onUpdate:modelValue": (modelValue: string | string[]) => {
            onUpdateModelValue(modelValue);
            return component.setProps({ modelValue });
          },
        },
      });
      const activator = component.get('[role="combobox"]');
      const press = async (key: string) => {
        await activator.trigger("keydown", { key });
        await flushPromises();
      };
      await press("ArrowDown");
      await press("End");
      await press("Enter");
      await press("Home");
      await press("ArrowDown");
      await press("Enter");

      expect(component.get('[role="listbox"]').attributes("aria-multiselectable")).toBe("true");
      expect(onUpdateModelValue.mock.calls.map(([modelValue]) => modelValue)).toStrictEqual([
        ["plan", "auto"],
        ["auto"],
      ]);
      expect(activator.attributes("aria-expanded")).toBe("true");
      expect(component.findAll('[aria-selected="true"]').map((option) => option.text())).toStrictEqual(["Auto"]);
    });
  });
});
