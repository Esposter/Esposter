// @vitest-environment happy-dom
import { mountInHost } from "#shared/test/mountInHost.test";
import UiRequiredMark from "#src/components/Ui/RequiredMark.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { describe, expect, test } from "vitest";

describe("uiRequiredMark", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    test("draws a star that speech skips, and says required once", () => {
      expect.hasAssertions();

      const component = mountInHost(UiRequiredMark);

      expect(component.get('[aria-hidden="true"]').text()).toBe("*");
      expect(component.text()).toBe("* required");
    });

    test("draws the star alone where the control says required itself", () => {
      expect.hasAssertions();

      const component = mountInHost(UiRequiredMark, { props: { isSilent: true } });

      expect(component.text()).toBe("*");
    });
  });
});
