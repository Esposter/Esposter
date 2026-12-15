// @vitest-environment happy-dom
import { mountInHost } from "#shared/test/mountInHost.test";
import { createPdfDocument } from "#src/components/Pdf/Viewer/createPdfDocument.test";
import { createPdfViewerState } from "#src/components/Pdf/Viewer/createPdfViewerState.test";
import { setupIntersectionObserver } from "#src/components/Pdf/Viewer/setupIntersectionObserver.test";
import PdfViewerThumbnailRail from "#src/components/Pdf/Viewer/ThumbnailRail.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { flushPromises } from "@vue/test-utils";
import { afterEach, describe, expect, test, vi } from "vitest";

const mountRail = (currentPageNumber = 1) => {
  const viewer = createPdfViewerState({ currentPageNumber: ref(currentPageNumber) });
  const component = mountInHost(PdfViewerThumbnailRail, { props: { pdfDocument: createPdfDocument(6), viewer } });

  return { component, viewer };
};
const getCard = (component: ReturnType<typeof mountRail>["component"], pageNumber: number) =>
  component.findAll("button").find((button) => button.text() === `Page ${pageNumber}`);

describe("pdfViewerThumbnailRail", () => {
  setupIntersectionObserver();

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    test("a thumbnail not yet drawn holds its place", async () => {
      expect.hasAssertions();

      const { component } = mountRail();
      await flushPromises();

      expect(component.findAll("button")).toHaveLength(6);
      expect(getCard(component, 1)?.find("canvas").exists()).toBe(true);
    });

    test("choosing a thumbnail", async () => {
      expect.hasAssertions();

      const { component, viewer } = mountRail();
      await getCard(component, 4)?.trigger("click");

      expect(viewer.goToPage).toHaveBeenCalledExactlyOnceWith(4);
    });

    test("the page in view is marked", () => {
      expect.hasAssertions();

      const { component } = mountRail(2);

      expect(getCard(component, 2)?.attributes("aria-current")).toBe("true");
      expect(getCard(component, 3)?.attributes("aria-current")).toBeUndefined();
    });
  });
});
