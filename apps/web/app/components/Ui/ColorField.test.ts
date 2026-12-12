// @vitest-environment happy-dom
import { mountInHost } from "#shared/test/mountInHost.test";
import UiColorField from "#src/components/Ui/ColorField.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { UiStyles } from "#src/models/ui/UiStyle";
import { UiIconMap } from "#src/services/ui/UiIconMap";
import { flushPromises } from "@vue/test-utils";
import { afterEach, describe, expect, test, vi } from "vitest";

// `happy-dom` keeps a named colour as it was written, where a browser computes red in rgb, so the computed colour is
// Stubbed to the rgb a browser gives
const stubComputedRed = () => {
  const computedStyle = window.document.createElement("span").style;
  computedStyle.color = "rgb(255, 0, 0)";
  vi.spyOn(window, "getComputedStyle").mockReturnValue(computedStyle);
};

describe("uiColorField", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const label = "label";

    afterEach(() => {
      vi.restoreAllMocks();
    });

    test("is a colour input named by its label, showing the value it holds", async () => {
      expect.hasAssertions();

      const onUpdate = vi.fn<(modelValue: string) => void>();
      const component = mountInHost(UiColorField, {
        props: { label, modelValue: "#000000", "onUpdate:modelValue": onUpdate },
      });
      const control = component.get('input[type="color"]');

      expect(component.get(`label[for="${control.attributes("id")}"]`).text()).toBe(label);
      expect(component.get("code").text()).toBe("#000000");

      await control.setValue("#ffffff");

      expect(onUpdate).toHaveBeenCalledExactlyOnceWith("#ffffff");
    });

    test("a held reference shows the colour of the swatch it names in the picker, which holds only a colour", () => {
      expect.hasAssertions();

      const component = mountInHost(UiColorField, {
        props: { label, modelValue: "var(--color-brand)", swatches: [{ name: "color-brand", value: "#ff0000" }] },
      });

      expect(component.get<HTMLInputElement>('input[type="color"]').element.value).toBe("#ff0000");
    });

    test("picking a swatch stores a reference to its colour rather than the colour", async () => {
      expect.hasAssertions();

      const onUpdate = vi.fn<(modelValue: string) => void>();
      const component = mountInHost(UiColorField, {
        props: {
          label,
          modelValue: "#000000",
          "onUpdate:modelValue": onUpdate,
          swatches: [{ name: "color-brand", value: "#ff0000" }],
        },
      });

      await component.get('button[aria-label="color-brand"]').trigger("click");

      expect(onUpdate).toHaveBeenCalledExactlyOnceWith("var(--color-brand)");
    });

    test("a selected swatch draws a check mark over its fill, and an unselected one does not", () => {
      expect.hasAssertions();

      const component = mountInHost(UiColorField, {
        props: {
          label,
          modelValue: "var(--color-brand)",
          swatches: [
            { name: "color-brand", value: "#ff0000" },
            { name: "color-accent", value: "#00ff00" },
          ],
        },
      });
      const checkClass = UiIconMap[uiStyle][UiIconMeaning.Selected];

      expect(component.get('button[aria-label="color-brand"]').find(`[class~="${checkClass}"]`).exists()).toBe(true);
      expect(component.get('button[aria-label="color-accent"]').find(`[class~="${checkClass}"]`).exists()).toBe(false);
    });

    test("a selected swatch is pressed, and its check mark is hidden from assistive technology", () => {
      expect.hasAssertions();

      const component = mountInHost(UiColorField, {
        props: { label, modelValue: "var(--color-brand)", swatches: [{ name: "color-brand", value: "#ff0000" }] },
      });
      const swatch = component.get('button[aria-label="color-brand"]');
      const checkClass = UiIconMap[uiStyle][UiIconMeaning.Selected];

      expect(swatch.attributes("aria-pressed")).toBe("true");
      expect(swatch.get(`[class~="${checkClass}"]`).attributes("aria-hidden")).toBe("true");
    });

    test("the check mark takes the colour that contrasts more with the selected swatch's fill", () => {
      expect.hasAssertions();

      const component = mountInHost(UiColorField, {
        props: { label, modelValue: "var(--color-brand)", swatches: [{ name: "color-brand", value: "#000000" }] },
      });

      const checkClass = UiIconMap[uiStyle][UiIconMeaning.Selected];

      expect(component.get<HTMLElement>(`[class~="${checkClass}"]`).element.style.color).toBe("#ffffff");
    });

    test("a colour that is not hex shows in the picker as the hex of the colour the browser reads it as", async () => {
      expect.hasAssertions();

      stubComputedRed();
      const component = mountInHost(UiColorField, { props: { label, modelValue: "red" } });

      await flushPromises();

      expect(component.get<HTMLInputElement>('input[type="color"]').element.value).toBe("#ff0000");
    });

    test("a held reference to a swatch of a colour that is not hex shows that colour in the picker", async () => {
      expect.hasAssertions();

      stubComputedRed();
      const component = mountInHost(UiColorField, {
        props: { label, modelValue: "var(--color-brand)", swatches: [{ name: "color-brand", value: "red" }] },
      });

      await flushPromises();

      expect(component.get<HTMLInputElement>('input[type="color"]').element.value).toBe("#ff0000");
    });
  });
});
