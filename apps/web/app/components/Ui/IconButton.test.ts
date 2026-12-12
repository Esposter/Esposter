// @vitest-environment happy-dom
import { mountInHost } from "#shared/test/mountInHost.test";
import UiIconButton from "#src/components/Ui/IconButton.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { UiStyles } from "#src/models/ui/UiStyle";
import { describe, expect, test } from "vitest";

describe("uiIconButton", () => {
  const label = "label";

  test("draws its shortcut in capitals inside its tooltip", () => {
    expect.hasAssertions();

    const shortcut = "s";
    const component = mountInHost(UiIconButton, { props: { label, meaning: UiIconMeaning.Save, shortcut } });

    expect(component.get('[role="tooltip"] kbd').text()).toBe("S");
  });

  // A toolbar marks its own unavailable items, and the button without a reason of its own must not erase that
  test("a button without a reason keeps the aria-disabled its caller passes", () => {
    expect.hasAssertions();

    const component = mountInHost(UiIconButton, {
      attrs: { "aria-disabled": true },
      props: { label, meaning: UiIconMeaning.Save },
    });

    expect(component.get("button").attributes("aria-disabled")).toBe("true");
  });

  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const disabledReason = "a";

    // Drawn unavailable without being taken out of reach: it stays focusable and hoverable, so its tooltip can say why
    test("a button given a reason it is unavailable stays focusable and says why in its tooltip", () => {
      expect.hasAssertions();

      const component = mountInHost(UiIconButton, {
        props: { disabledReason, label, meaning: UiIconMeaning.ArrowDown },
      });
      const button = component.get("button");

      expect(button.attributes("aria-disabled")).toBe("true");
      expect(button.attributes("disabled")).toBeUndefined();
      expect(component.get('[role="tooltip"]').text()).toBe(`${label}. ${disabledReason}`);
    });
  });
});
