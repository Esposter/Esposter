// @vitest-environment happy-dom
import { mountInHost } from "#shared/test/mountInHost.test";
import UiInlineAction from "#src/components/Ui/InlineAction.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { describe, expect, test } from "vitest";

describe("uiInlineAction", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    test("is a button named by its text that never submits a form around it", () => {
      expect.hasAssertions();

      const text = "a";
      const button = mountInHost(UiInlineAction, { slots: { default: text } }).get("button");

      expect(button.attributes("type")).toBe("button");
      expect(button.text()).toBe(text);
    });
  });
});
