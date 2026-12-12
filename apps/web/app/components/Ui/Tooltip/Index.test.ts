// @vitest-environment happy-dom
import { mountInHost } from "#shared/test/mountInHost.test";
import UiIconButton from "#src/components/Ui/IconButton.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import UiTooltip from "#src/components/Ui/Tooltip/Index.vue";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { UiStyles } from "#src/models/ui/UiStyle";
import { describe, expect, test } from "vitest";

describe("uiTooltip", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const label = "label";

    test("draws its label as a manual popover, leaving the element's own type and state alone", () => {
      expect.hasAssertions();

      const component = mountInHost(UiIconButton, {
        attrs: { disabled: true, type: "submit" },
        props: { label, meaning: UiIconMeaning.Remove },
      });
      const button = component.get("button");
      const tooltip = component.get('[role="tooltip"]');

      expect(button.attributes("type")).toBe("submit");
      expect(button.attributes("disabled")).toBe("");
      expect(button.attributes("aria-describedby")).toBeUndefined();
      expect(tooltip.attributes("popover")).toBe("manual");
      expect(tooltip.text()).toBe(label);
    });

    test("draws its content in place of its label", () => {
      expect.hasAssertions();

      const content = "a";
      const component = mountInHost(UiTooltip, {
        props: { label },
        slots: { content: () => content, default: () => h("button") },
      });

      expect(component.get('[role="tooltip"]').text()).toBe(content);
    });
  });
});
