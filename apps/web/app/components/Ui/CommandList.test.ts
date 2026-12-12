// @vitest-environment happy-dom
import type { UiCommand } from "#src/models/ui/UiCommand";

import { mountInHost } from "#shared/test/mountInHost.test";
import UiCommandList from "#src/components/Ui/CommandList.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { takeOne } from "@esposter/shared";
import { flushPromises } from "@vue/test-utils";
import { describe, expect, test, vi } from "vitest";

describe("uiCommandList", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const commands: UiCommand[] = [
      { group: "a", icon: "", id: "a", run: vi.fn<() => void>(), title: "a" },
      { group: "a", icon: "", id: "b", run: vi.fn<() => void>(), title: "b" },
      { group: "b", icon: "", id: "c", run: vi.fn<() => void>(), title: "c" },
    ];
    const mountCommandList = async () => {
      const onSelect = vi.fn<(command: UiCommand) => void>();
      const component = mountInHost(UiCommandList, {
        attachTo: document.body,
        props: { commands, label: "label", onSelect, placeholder: "", query: "" },
      });
      await flushPromises();
      const field = component.get<HTMLInputElement>('[role="combobox"]');
      const getHighlightedTitle = () =>
        document.getElementById(field.attributes("aria-activedescendant") ?? "")?.textContent.trim();
      return { component, field, getHighlightedTitle, onSelect };
    };

    test("ties its field to the list and highlights the first command, with one heading per group", async () => {
      expect.hasAssertions();

      const { component, field, getHighlightedTitle } = await mountCommandList();

      expect(field.attributes("aria-controls")).toBe(component.get('[role="listbox"]').attributes("id"));
      expect(getHighlightedTitle()).toBe("a");
      expect(component.findAll('[role="presentation"]').map((heading) => heading.text())).toStrictEqual(["a", "b"]);
    });

    test("walks the list with the arrows while the field keeps focus, and picks with Enter", async () => {
      expect.hasAssertions();

      const { field, getHighlightedTitle, onSelect } = await mountCommandList();
      field.element.focus();
      await field.trigger("keydown", { key: "ArrowDown" });
      await field.trigger("keydown", { key: "ArrowDown" });
      await field.trigger("keydown", { key: "ArrowUp" });

      expect(getHighlightedTitle()).toBe("b");
      expect(document.activeElement).toBe(field.element);

      await field.trigger("keydown", { key: "Enter" });

      expect(onSelect).toHaveBeenCalledExactlyOnceWith(takeOne(commands, 1));
    });

    test("leaves the arrows and Enter in an IME composition to the field, which neither moves nor picks", async () => {
      expect.hasAssertions();

      const { field, getHighlightedTitle, onSelect } = await mountCommandList();
      field.element.focus();
      const press = (key: string) => {
        const event = new KeyboardEvent("keydown", { bubbles: true, cancelable: true, isComposing: true, key });
        field.element.dispatchEvent(event);
        return event.defaultPrevented;
      };

      expect([press("ArrowDown"), press("Enter")]).toStrictEqual([false, false]);
      expect(getHighlightedTitle()).toBe("a");
      expect(onSelect).not.toHaveBeenCalled();
    });

    test("lists a disabled command as unavailable and never chooses it", async () => {
      expect.hasAssertions();

      const onSelect = vi.fn<(command: UiCommand) => void>();
      const component = mountInHost(UiCommandList, {
        props: {
          commands: [{ ...takeOne(commands, 0), isDisabled: true }],
          label: "label",
          onSelect,
          placeholder: "",
          query: "",
        },
      });
      await component.get('[role="option"]').trigger("click");

      expect(component.get('[role="option"]').attributes("aria-disabled")).toBe("true");
      expect(onSelect).not.toHaveBeenCalled();
    });

    test("marks the chosen member of a group of choices", () => {
      expect.hasAssertions();

      const component = mountInHost(UiCommandList, {
        props: {
          commands: [
            { group: "a", icon: "", id: "a", isSelected: false, title: "a" },
            { group: "a", icon: "", id: "b", isSelected: true, title: "b" },
          ],
          label: "label",
          placeholder: "",
          query: "",
        },
      });

      expect(
        component.findAll('[role="option"]').map((option) => option.find('[aria-label="Chosen"]').exists()),
      ).toStrictEqual([false, true]);
    });
  });
});
