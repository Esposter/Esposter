// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import UiTokenField from "#src/components/Ui/TokenField.vue";
import { UiStyles } from "#src/models/ui/UiStyle";
import { flushPromises } from "@vue/test-utils";
import { describe, expect, test, vi } from "vitest";

describe("uiTokenField", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const label = "label";
    const tokens = ["a", "b"];
    const mountTokenField = (text = "", attrs: Record<string, unknown> = {}) =>
      mountSuspendedInHost(UiTokenField<string>, {
        attachTo: document.body,
        attrs,
        props: { getTokenTitle: (token) => token, label, text, tokens },
        slots: { panel: () => h("button", { type: "button" }, "a") },
      });

    test("names its text by its label and draws each token with a button that removes it", async () => {
      expect.hasAssertions();

      const onUpdateTokens = vi.fn<(tokens: string[]) => void>();
      const component = await mountTokenField("", { "onUpdate:tokens": onUpdateTokens });
      await component.get('[aria-label="Remove a"]').trigger("click");

      expect(component.get("input").attributes("aria-label")).toBe(label);
      expect(onUpdateTokens.mock.calls).toStrictEqual([[["b"]]]);
    });

    test("takes the last token back on Backspace in empty text, and keeps it while there is text", async () => {
      expect.hasAssertions();

      const onUpdateTokens = vi.fn<(tokens: string[]) => void>();
      const component = await mountTokenField("", { "onUpdate:tokens": onUpdateTokens });
      await component.get("input").trigger("keydown", { key: "Backspace" });
      await component.setProps({ text: label });
      await component.get("input").trigger("keydown", { key: "Backspace" });

      expect(onUpdateTokens.mock.calls).toStrictEqual([[["a"]]]);
    });

    test("leaves Enter, Backspace and Escape in an IME composition to the field", async () => {
      expect.hasAssertions();

      const onSubmit = vi.fn<() => void>();
      const onUpdateTokens = vi.fn<(tokens: string[]) => void>();
      const component = await mountTokenField("", { onSubmit, "onUpdate:tokens": onUpdateTokens });
      const input = component.get("input");
      await input.trigger("focus");
      await flushPromises();
      await input.trigger("keydown", { isComposing: true, key: "Enter" });
      await input.trigger("keydown", { isComposing: true, key: "Backspace" });
      await input.trigger("keydown", { isComposing: true, key: "Escape" });
      await flushPromises();

      expect(onSubmit).not.toHaveBeenCalled();
      expect(onUpdateTokens).not.toHaveBeenCalled();
      expect(input.attributes("aria-expanded")).toBe("true");
    });

    test("opens its panel as the text is focused, submits on Enter, and closes on Escape", async () => {
      expect.hasAssertions();

      const onSubmit = vi.fn<() => void>();
      const component = await mountTokenField("", { onSubmit });
      const input = component.get("input");
      await input.trigger("focus");
      await flushPromises();

      expect(input.attributes("aria-expanded")).toBe("true");

      await input.trigger("keydown", { key: "Enter" });
      await input.trigger("keydown", { key: "Escape" });
      await flushPromises();

      expect(onSubmit.mock.calls).toStrictEqual([[]]);
      expect(input.attributes("aria-expanded")).toBe("false");
    });

    test("closes its panel on Escape in the panel and returns to the text", async () => {
      expect.hasAssertions();

      const component = await mountTokenField();
      const input = component.get("input");
      // Focused for real rather than by a dispatched event, since the panel hands focus back to where it was
      input.element.focus();
      await flushPromises();
      const button = component.get<HTMLButtonElement>('[role="dialog"] button');
      button.element.focus();
      await button.trigger("keydown", { key: "Escape" });
      await flushPromises();

      expect(document.activeElement).toBe(input.element);
      expect(input.attributes("aria-expanded")).toBe("false");
    });
  });
});
