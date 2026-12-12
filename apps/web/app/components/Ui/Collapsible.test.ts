// @vitest-environment happy-dom
import { mountInHost } from "#shared/test/mountInHost.test";
import UiCollapsible from "#src/components/Ui/Collapsible.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { flushPromises } from "@vue/test-utils";
import { describe, expect, test, vi } from "vitest";

describe("uiCollapsible", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const title = "b";
    const content = "a";
    const mountCollapsible = (modelValue: boolean, onUpdate = vi.fn<(modelValue: boolean) => void>()) =>
      mountInHost(UiCollapsible, {
        props: { modelValue, "onUpdate:modelValue": onUpdate },
        slots: { default: content, title },
      });

    test("ties its trigger to the content it shows, which is no landmark", () => {
      expect.hasAssertions();

      const component = mountCollapsible(true);
      const trigger = component.get("button");
      const panel = component.get(`#${trigger.attributes("aria-controls")}`);

      expect(trigger.text()).toBe(title);
      expect(trigger.attributes("aria-expanded")).toBe("true");
      expect(panel.text()).toBe(content);
      expect(panel.attributes("hidden")).toBeUndefined();
      expect(panel.attributes("role")).toBeUndefined();
    });

    test("hides its content while closed and toggles its model when pressed", async () => {
      expect.hasAssertions();

      const onUpdate = vi.fn<(modelValue: boolean) => void>();
      const component = mountCollapsible(false, onUpdate);
      const trigger = component.get("button");

      expect(trigger.attributes("aria-expanded")).toBe("false");
      expect(component.get(`#${trigger.attributes("aria-controls")}`).attributes("hidden")).toBe("");

      await trigger.trigger("click");
      await flushPromises();

      expect(onUpdate).toHaveBeenCalledExactlyOnceWith(true);
    });

    test("keeps its actions beside the trigger rather than inside it", () => {
      expect.hasAssertions();

      const component = mountInHost(UiCollapsible, {
        props: { modelValue: true },
        slots: { actions: "<a href>a</a>", default: content, title },
      });

      expect(component.get("button").text()).toBe(title);
      expect(component.find("button a").exists()).toBe(false);
      expect(component.find("a").text()).toBe("a");
    });

    test("hands its header row what the call site gives it, around the trigger and the actions", async () => {
      expect.hasAssertions();

      const onContextmenu = vi.fn<(event: MouseEvent) => void>();
      const component = mountInHost(UiCollapsible, {
        props: { headerAttrs: { onContextmenu }, modelValue: true },
        slots: { default: content, title },
      });
      await component.get("button").trigger("contextmenu");

      expect(onContextmenu).toHaveBeenCalledTimes(1);
    });
  });
});
