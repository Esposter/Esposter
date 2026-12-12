// @vitest-environment happy-dom
import { mountInHost } from "#shared/test/mountInHost.test";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import UiSwitch from "#src/components/Ui/Switch.vue";
import { UiStyles } from "#src/models/ui/UiStyle";
import { flushPromises } from "@vue/test-utils";
import { describe, expect, test, vi } from "vitest";

describe("uiSwitch", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const label = "label";

    test("is a named switch that says whether it is on and flips when pressed", async () => {
      expect.hasAssertions();

      const onUpdateModelValue = vi.fn<(modelValue: boolean) => void>();
      const component = mountInHost(UiSwitch, {
        props: { label, modelValue: false, "onUpdate:modelValue": onUpdateModelValue },
      });
      const control = component.get('[role="switch"]');

      expect(control.attributes("aria-label")).toBe(label);
      expect(control.attributes("aria-checked")).toBe("false");

      await control.trigger("click");
      await flushPromises();

      expect(onUpdateModelValue).toHaveBeenCalledExactlyOnceWith(true);
    });
  });
});
