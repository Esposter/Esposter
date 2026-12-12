// @vitest-environment happy-dom
import { mountInHost } from "#shared/test/mountInHost.test";
import { createPdfViewerState } from "#src/components/Pdf/Viewer/createPdfViewerState.test";
import PdfViewerWatermarkDialog from "#src/components/Pdf/Viewer/WatermarkDialog.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { flushPromises } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, test } from "vitest";

const mountDialog = (viewer = createPdfViewerState()) => {
  const component = mountInHost(PdfViewerWatermarkDialog, {
    attachTo: document.body,
    props: { filename: "a.pdf", modelValue: true, viewer },
  });

  return { component, viewer };
};
// The dialog's own buttons are read from the document, since the shell draws them outside the component's element
const getButton = (label: string) =>
  [...document.body.querySelectorAll<HTMLButtonElement>("dialog button")].find(
    (button) => button.textContent.trim() === label,
  );

describe("pdfViewerWatermarkDialog", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    test("an empty watermark cannot be downloaded", async () => {
      expect.hasAssertions();

      mountDialog();
      await flushPromises();

      expect(getButton("Download")?.hasAttribute("disabled")).toBe(true);
    });

    test("a watermark of only spaces cannot be downloaded", async () => {
      expect.hasAssertions();

      const { component } = mountDialog();
      await flushPromises();
      await component.get("input").setValue(" ");
      await flushPromises();

      expect(getButton("Download")?.hasAttribute("disabled")).toBe(true);
    });

    test("downloading with a watermark", async () => {
      expect.hasAssertions();

      const { component, viewer } = mountDialog();
      await flushPromises();
      await component.get("input").setValue("a");
      getButton("Download")?.click();
      await flushPromises();

      expect(viewer.download).toHaveBeenCalledExactlyOnceWith("a.pdf", "a");
    });

    test("cancelling the watermark dialog saves nothing", async () => {
      expect.hasAssertions();

      const { component, viewer } = mountDialog();
      await flushPromises();
      await component.get("input").setValue("a");
      getButton("Cancel")?.click();
      await flushPromises();

      expect(viewer.download).not.toHaveBeenCalled();
    });
  });
});
