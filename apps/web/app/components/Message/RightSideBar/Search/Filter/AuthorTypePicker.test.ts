// @vitest-environment nuxt

import type { SerializableValue } from "@esposter/db-schema";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import AuthorTypePicker from "#src/components/Message/RightSideBar/Search/Filter/AuthorTypePicker.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { FilterTypeAuthorType } from "@esposter/db-schema";
import { flushPromises } from "@vue/test-utils";
import { assert, describe, expect, test, vi } from "vitest";

describe("authorTypePicker", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    test("is a named list and selects an author type", async () => {
      expect.hasAssertions();

      const onSelect = vi.fn<(value: SerializableValue) => void>();
      const component = await mountSuspendedInHost(AuthorTypePicker, { attachTo: document.body, attrs: { onSelect } });
      const list = component.get('[role="list"]');
      const firstOption = list.get("button");
      firstOption.element.focus();
      await firstOption.trigger("keydown", { key: "ArrowDown" });
      await flushPromises();
      const secondOption = list.findAll("button")[1];
      assert.exists(secondOption);

      expect(list.attributes("aria-label")).toBe("Options");
      expect(list.findAll('[role="listitem"]').map((item) => item.text())).toStrictEqual(["User", "Webhook"]);
      expect(document.activeElement).toBe(secondOption.element);

      await secondOption.trigger("click");

      expect(onSelect).toHaveBeenCalledExactlyOnceWith(FilterTypeAuthorType.Webhook);

      component.unmount();
    });
  });
});
