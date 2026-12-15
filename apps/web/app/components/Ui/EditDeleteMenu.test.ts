// @vitest-environment happy-dom
import { mountInHost } from "#shared/test/mountInHost.test";
import UiEditDeleteMenu from "#src/components/Ui/EditDeleteMenu.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { flushPromises } from "@vue/test-utils";
import { describe, expect, test, vi } from "vitest";

describe("uiEditDeleteMenu", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const label = "label";
    const editLabel = "a";
    const deleteLabel = "b";

    test("lists Edit above a Delete drawn in the error colour, under the trigger's label", async () => {
      expect.hasAssertions();

      const component = mountInHost(UiEditDeleteMenu, {
        attachTo: document.body,
        props: { deleteLabel, editLabel, label },
      });
      const trigger = component.get("button");

      expect(trigger.attributes("aria-label")).toBe(label);

      await trigger.trigger("keydown", { key: "ArrowDown" });
      await flushPromises();
      const items = component.get('[role="menu"]').findAll('[role="menuitem"]');

      expect(items.map((item) => item.text())).toStrictEqual([editLabel, deleteLabel]);
      expect(items.map((item) => item.classes("text-error"))).toStrictEqual([false, true]);
    });

    test.each([
      { isDeletePicked: false, onDeleteCalls: 0, onEditCalls: 1 },
      { isDeletePicked: true, onDeleteCalls: 1, onEditCalls: 0 },
    ])("emits only the item picked from the keyboard", async ({ isDeletePicked, onDeleteCalls, onEditCalls }) => {
      expect.hasAssertions();

      const onDelete = vi.fn<() => void>();
      const onEdit = vi.fn<() => void>();
      const component = mountInHost(UiEditDeleteMenu, {
        attachTo: document.body,
        props: { deleteLabel, editLabel, label, onDelete, onEdit },
      });

      await component.get("button").trigger("keydown", { key: "ArrowDown" });
      await flushPromises();
      if (isDeletePicked) {
        await component.get('[role="menu"]').trigger("keydown", { key: "ArrowDown" });
        await flushPromises();
      }
      await component.get('[role="menu"]').trigger("keydown", { key: "Enter" });
      await flushPromises();

      expect(onDelete).toHaveBeenCalledTimes(onDeleteCalls);
      expect(onEdit).toHaveBeenCalledTimes(onEditCalls);
    });
  });
});
