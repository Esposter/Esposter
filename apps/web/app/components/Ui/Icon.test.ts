// @vitest-environment happy-dom
import { mountInHost } from "#shared/test/mountInHost.test";
import UiIcon from "#src/components/Ui/Icon.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { UiStyles } from "#src/models/ui/UiStyle";
import { UiIconMap } from "#src/services/ui/UiIconMap";
import { assert, describe, expect, test } from "vitest";

describe("uiIcon", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    test("draws its meaning in the nearest style's icon", () => {
      expect.hasAssertions();

      const component = mountInHost(UiIcon, { props: { meaning: UiIconMeaning.Success } });
      const icon = component.element.firstElementChild;

      assert.exists(icon);

      expect(icon.classList.contains(UiIconMap[uiStyle][UiIconMeaning.Success])).toBe(true);
    });

    test("hides an unlabelled icon from assistive technology", () => {
      expect.hasAssertions();

      const component = mountInHost(UiIcon, { props: { meaning: UiIconMeaning.Success } });
      const icon = component.element.firstElementChild;

      assert.exists(icon);

      expect(icon.getAttribute("aria-hidden")).toBe("true");
      expect(icon.getAttribute("role")).toBeNull();
    });

    test("names a labelled icon as an image", () => {
      expect.hasAssertions();

      const label = "label";
      const component = mountInHost(UiIcon, { props: { label, meaning: UiIconMeaning.Success } });
      const icon = component.element.firstElementChild;

      assert.exists(icon);

      expect(icon.getAttribute("aria-hidden")).toBeNull();
      expect(icon.getAttribute("aria-label")).toBe(label);
      expect(icon.getAttribute("role")).toBe("img");
    });
  });
});
