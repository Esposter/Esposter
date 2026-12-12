// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import UiButton from "#src/components/Ui/Button.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { describe, expect, test } from "vitest";

describe("uiButton", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    // The primitive sets a button's type and pressed state for its own groups; a form's submit button and a toggle
    // Outside any group still need the ones they were given
    test("keeps the type and pressed state its call site gives it", async () => {
      expect.hasAssertions();

      const component = await mountSuspendedInHost(UiButton, { attrs: { "aria-pressed": "true", type: "submit" } });

      expect(component.get("button").attributes("type")).toBe("submit");
      expect(component.get("button").attributes("aria-pressed")).toBe("true");
    });

    // A button that names no type must never submit the form it sits in
    test("is a plain button when its call site names no type", async () => {
      expect.hasAssertions();

      const component = await mountSuspendedInHost(UiButton);

      expect(component.get("button").attributes("type")).toBe("button");
    });

    test("is left out of the tab order and inert while disabled", async () => {
      expect.hasAssertions();

      const component = await mountSuspendedInHost(UiButton, { props: { disabled: true } });
      const button = component.get("button");

      expect(button.attributes("disabled")).toBe("");
      expect(button.attributes("aria-disabled")).toBe("true");
      expect(button.attributes("tabindex")).toBe("-1");
    });

    test("holds disabled and busy with a spinner while a write it started is pending", async () => {
      expect.hasAssertions();

      const component = await mountSuspendedInHost(UiButton, { props: { isPending: true } });
      const button = component.get("button");

      expect(button.attributes("disabled")).toBe("");
      expect(button.attributes("aria-busy")).toBe("true");
      expect(component.findComponent({ name: "UiSpinner" }).exists()).toBe(true);
    });
  });
});
