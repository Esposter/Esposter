// @vitest-environment happy-dom
import { mountInHost } from "#shared/test/mountInHost.test";
import UiCaretPopover from "#src/components/Ui/CaretPopover.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { describe, expect, test } from "vitest";

describe("uiCaretPopover", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const rect = new DOMRect(1, 1, 1, 1);

    test("stands a box the caret's size at its place, and holds its content in a panel nothing light-dismisses", () => {
      expect.hasAssertions();

      const component = mountInHost(UiCaretPopover, { props: { rect }, slots: { default: "a" } });
      const anchor = component.get<HTMLElement>('[aria-hidden="true"]');
      const panel = component.get('[popover="manual"]');

      expect(anchor.element.style.left).toBe("1px");
      expect(anchor.element.style.top).toBe("1px");
      expect(panel.text()).toBe("a");
    });
  });
});
