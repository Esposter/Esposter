// @vitest-environment happy-dom
import type { Item } from "#src/models/shared/Item";

import { mountInHost } from "#shared/test/mountInHost.test";
import UiOverflowMenu from "#src/components/Ui/OverflowMenu.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { UiStyles } from "#src/models/ui/UiStyle";
import { UiIconMap } from "#src/services/ui/UiIconMap";
import { flushPromises } from "@vue/test-utils";
import { describe, expect, test, vi } from "vitest";

describe("uiOverflowMenu", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const label = "label";

    test("runs the item picked by the keyboard, and draws a destructive one in the error colour", async () => {
      expect.hasAssertions();

      const rename = vi.fn<NonNullable<Item["onClick"]>>();
      const items: Item[] = [
        { icon: "", onClick: rename, title: "a" },
        { icon: "", isDanger: true, title: "b" },
      ];
      const component = mountInHost(UiOverflowMenu, { attachTo: document.body, props: { items, label } });
      const trigger = component.get("button");

      expect(trigger.attributes("aria-label")).toBe(label);

      await trigger.trigger("keydown", { key: "ArrowDown" });
      await flushPromises();
      const menu = component.get('[role="menu"]');

      expect(menu.findAll('[role="menuitem"]').map((item) => item.classes("text-error"))).toStrictEqual([false, true]);

      await menu.trigger("keydown", { key: "Enter" });
      await flushPromises();

      expect(rename).toHaveBeenCalledTimes(1);
      expect(document.activeElement).toBe(trigger.element);
    });

    test("draws an item's meaning in the style's own glyph", async () => {
      expect.hasAssertions();

      const items: Item[] = [{ meaning: UiIconMeaning.Download, title: "a" }];
      const component = mountInHost(UiOverflowMenu, { attachTo: document.body, props: { items, label } });
      await component.get("button").trigger("keydown", { key: "ArrowDown" });
      await flushPromises();

      expect(
        component.get('[role="menuitem"]').find(`[class~="${UiIconMap[uiStyle][UiIconMeaning.Download]}"]`).exists(),
      ).toBe(true);
    });
  });
});
