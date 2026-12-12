// @vitest-environment happy-dom
import { mountInHost } from "#shared/test/mountInHost.test";
import UiLoadingLine from "#src/components/Ui/LoadingLine.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { flushPromises } from "@vue/test-utils";
import { describe, expect, test } from "vitest";

describe("uiLoadingLine", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    test("is a named progress bar reporting how much is done", async () => {
      expect.hasAssertions();

      const label = "label";
      const value = 1;
      const component = mountInHost(UiLoadingLine, { props: { label, value } });
      await flushPromises();
      const progressbar = component.get('[role="progressbar"]');

      expect(progressbar.attributes("aria-label")).toBe(label);
      expect(progressbar.attributes("aria-valuenow")).toBe(String(value));
      expect(progressbar.attributes("aria-valuemin")).toBe("0");
      expect(progressbar.attributes("aria-valuemax")).toBe("100");
    });
  });
});
