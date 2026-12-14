// @vitest-environment happy-dom
import type { VueWrapper } from "@vue/test-utils";

import { MimeType } from "#shared/models/file/MimeType";
import { mountInHost } from "#shared/test/mountInHost.test";
import UiFileField from "#src/components/Ui/FileField.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { KIBIBYTE } from "@esposter/shared";
import { flushPromises } from "@vue/test-utils";
import { afterEach, describe, expect, test, vi } from "vitest";

// The files the field holds, as its button describes them
const getFilesText = (component: VueWrapper) =>
  component.get(`#${component.get("button").attributes("aria-describedby")}`).text();

const createDropEvent = (files: File[]) => {
  const event = new Event("drop", { bubbles: true, cancelable: true });
  Object.defineProperty(event, "dataTransfer", {
    value: { files, items: files.map(({ type }) => ({ kind: "file", type })) },
  });
  return event;
};

describe("uiFileField", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    afterEach(() => {
      vi.restoreAllMocks();
    });

    const label = "label";
    const accept = "image/*";
    const image = new File([new Uint8Array(KIBIBYTE)], "a", { type: MimeType.Png });
    const text = new File([""], "b", { type: MimeType.PlainText });
    const mountFileField = (isMultiple?: true) => {
      const component = mountInHost(UiFileField, {
        attachTo: document.body,
        props: {
          accept,
          isMultiple,
          label,
          modelValue: [],
          "onUpdate:modelValue": (modelValue: File[]) => component.setProps({ modelValue }),
        },
      });
      return component;
    };

    test("is a button named by its visible label that opens the picker for what it accepts", async () => {
      expect.hasAssertions();

      const component = mountFileField();
      const button = component.get("button");
      const input = component.get<HTMLInputElement>('input[type="file"]');
      const click = vi.spyOn(input.element, "click");
      await button.trigger("click");

      expect(button.attributes("type")).toBe("button");
      expect(component.get(`#${button.attributes("aria-labelledby")}`).text()).toBe(label);
      expect(input.attributes("accept")).toBe(accept);
      expect(input.attributes("multiple")).toBeUndefined();
      expect(click).toHaveBeenCalledExactlyOnceWith();
    });

    test("takes what the picker chose, describes it by name and size, and clears it", async () => {
      expect.hasAssertions();

      const component = mountFileField(true);
      const input = component.get<HTMLInputElement>('input[type="file"]');
      Object.defineProperty(input.element, "files", { value: [image, text] });
      await input.trigger("change");

      expect(input.attributes("multiple")).toBe("");
      expect(getFilesText(component)).toBe(`${image.name} 1 KB`);

      await component.get(`[aria-label="Clear ${label}"]`).trigger("click");

      expect(component.get("button").text()).toBe("Choose or drop files");
      expect(component.get("button").attributes("aria-describedby")).toBeUndefined();
      expect(component.find(`[aria-label="Clear ${label}"]`).exists()).toBe(false);
    });

    test("keeps what it holds when a pick has nothing it accepts, as a drop does", async () => {
      expect.hasAssertions();

      const component = mountFileField(true);
      const input = component.get<HTMLInputElement>('input[type="file"]');
      Object.defineProperty(input.element, "files", { configurable: true, value: [image] });
      await input.trigger("change");
      Object.defineProperty(input.element, "files", { configurable: true, value: [text] });
      await input.trigger("change");

      expect(getFilesText(component)).toBe(`${image.name} 1 KB`);
    });

    test("takes what is dropped onto it that it accepts", async () => {
      expect.hasAssertions();

      const component = mountFileField(true);
      await flushPromises();
      component.get("button").element.dispatchEvent(createDropEvent([text, image]));
      await flushPromises();

      expect(getFilesText(component)).toBe(`${image.name} 1 KB`);
    });
  });
});
