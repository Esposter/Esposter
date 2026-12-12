// @vitest-environment happy-dom
import { mountInHost } from "#shared/test/mountInHost.test";
import UiBadge from "#src/components/Ui/Badge.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { assert, describe, expect, test } from "vitest";

describe("uiBadge", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    test("hides an unlabelled count from assistive technology", () => {
      expect.hasAssertions();

      const component = mountInHost(UiBadge, { props: { count: 0 } });
      const badge = component.element.firstElementChild;

      assert.exists(badge);

      expect(component.text()).toBe("0");
      expect(badge.getAttribute("aria-hidden")).toBe("true");
      expect(badge.getAttribute("role")).toBeNull();
    });

    test("names a labelled count as an image", () => {
      expect.hasAssertions();

      const label = "label";
      const component = mountInHost(UiBadge, { props: { count: 0, label } });
      const badge = component.element.firstElementChild;

      assert.exists(badge);

      expect(badge.getAttribute("aria-hidden")).toBeNull();
      expect(badge.getAttribute("aria-label")).toBe(label);
      expect(badge.getAttribute("role")).toBe("img");
    });
  });
});
