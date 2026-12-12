// @vitest-environment happy-dom
import { mountInHost } from "#shared/test/mountInHost.test";
import UiChip from "#src/components/Ui/Chip.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { UiStyles } from "#src/models/ui/UiStyle";
import { UiToken } from "#src/models/ui/UiToken";
import { describe, expect, test, vi } from "vitest";

describe("uiChip", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    test("reads as its words alone, its mark and block hidden from assistive technology", () => {
      expect.hasAssertions();

      const text = "a";
      const component = mountInHost(UiChip, {
        props: { meaning: UiIconMeaning.Filter, token: UiToken.Info },
        slots: { default: text },
      });
      const decorations = component.findAll('[aria-hidden="true"]');

      expect(component.text()).toBe(text);
      expect(decorations.map((decoration) => decoration.attributes("style"))).toStrictEqual([
        "background-color: var(--ui-info);",
        undefined,
      ]);
    });

    test("holds a remove button named by its remove label, and none without one", async () => {
      expect.hasAssertions();

      const removeLabel = "a";
      const onRemove = vi.fn<() => void>();
      const component = mountInHost(UiChip, { props: { onRemove, removeLabel }, slots: { default: "" } });
      await component.get(`button[aria-label="${removeLabel}"]`).trigger("click");

      expect(onRemove).toHaveBeenCalledExactlyOnceWith();

      await component.setProps({ removeLabel: undefined });

      expect(component.find("button").exists()).toBe(false);
    });
  });
});
