// @vitest-environment nuxt
import type { UiTreeItem } from "#src/models/ui/UiTreeItem";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import { press } from "#src/components/Ui/press.test";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import UiTree from "#src/components/Ui/Tree/Index.vue";
import { UiStyles } from "#src/models/ui/UiStyle";
import { describe, expect, test } from "vitest";

describe("uiTree", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const label = "label";
    const items: UiTreeItem[] = [
      {
        children: [
          { children: [], id: "b", title: "b" },
          { children: [], id: "c", title: "c" },
        ],
        id: "a",
        title: "a",
      },
      { children: [], id: "ba", title: "ba" },
    ];

    test("arrow down moves focus to the next item and selects it", async () => {
      expect.hasAssertions();

      const component = await mountSuspendedInHost(UiTree, {
        attachTo: document.body,
        props: {
          items,
          label,
          modelValue: "",
          "onUpdate:modelValue": (modelValue: string) => component.setProps({ modelValue }),
        },
      });
      component.get<HTMLElement>('[data-item-id="a"]').element.focus();

      await expect(press("ArrowDown")).resolves.toBe("b");
      expect(component.get('[data-item-id="b"]').attributes("aria-selected")).toBe("true");

      component.unmount();
    });

    test("a click selects the item it lands on, though the click does not take focus", async () => {
      expect.hasAssertions();

      const component = await mountSuspendedInHost(UiTree, {
        attachTo: document.body,
        props: {
          items,
          label,
          modelValue: "",
          "onUpdate:modelValue": (modelValue: string) => component.setProps({ modelValue }),
        },
      });
      await component.get('[data-item-id="ba"] button').trigger("click");

      expect(component.get('[data-item-id="ba"]').attributes("aria-selected")).toBe("true");

      component.unmount();
    });

    test("typing the start of a title moves focus to that item", async () => {
      expect.hasAssertions();

      const component = await mountSuspendedInHost(UiTree, {
        attachTo: document.body,
        props: { items, label, modelValue: "" },
      });
      component.get<HTMLElement>('[data-item-id="a"]').element.focus();

      await expect(press("b")).resolves.toBe("b");

      component.unmount();
    });
  });
});
