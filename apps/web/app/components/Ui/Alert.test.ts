// @vitest-environment happy-dom
import { mountInHost } from "#shared/test/mountInHost.test";
import UiAlert from "#src/components/Ui/Alert.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { describe, expect, test } from "vitest";

describe("uiAlert", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const text = "a";

    test.each([
      ["error", "alert", "assertive"],
      ["warning", "status", "polite"],
    ] as const)("reads a %s out as a live %s region", (status, role, live) => {
      expect.hasAssertions();

      const component = mountInHost(UiAlert, { props: { status }, slots: { default: text } });
      const alert = component.get(`[role="${role}"]`);

      expect(alert.attributes("aria-live")).toBe(live);
      expect(alert.text()).toBe(text);
    });
  });
});
