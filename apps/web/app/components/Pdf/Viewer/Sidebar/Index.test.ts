// @vitest-environment happy-dom
import type { PdfComment, PdfOutline } from "vue-pdfjs-headless";

import { mountInHost } from "#shared/test/mountInHost.test";
import { createPdfAnnotationsState } from "#src/components/Pdf/Viewer/createPdfAnnotationsState.test";
import { createPdfDocument } from "#src/components/Pdf/Viewer/createPdfDocument.test";
import { createPdfViewerState } from "#src/components/Pdf/Viewer/createPdfViewerState.test";
import { setupIntersectionObserver } from "#src/components/Pdf/Viewer/setupIntersectionObserver.test";
import PdfViewerSidebar from "#src/components/Pdf/Viewer/Sidebar/Index.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { PdfSidebarTab } from "#src/models/pdf/PdfSidebarTab";
import { UiStyles } from "#src/models/ui/UiStyle";
import { flushPromises } from "@vue/test-utils";
import { afterEach, describe, expect, test, vi } from "vitest";

const mountSidebar = (
  outline: PdfOutline | undefined = [],
  comments: PdfComment[] | undefined = [],
  onChoosePage = vi.fn<() => void>(),
) =>
  mountInHost(PdfViewerSidebar, {
    props: {
      annotations: createPdfAnnotationsState({ comments: shallowRef<PdfComment[] | undefined>(comments) }),
      onChoosePage,
      pdfDocument: createPdfDocument(1),
      tab: PdfSidebarTab.Outline,
      viewer: createPdfViewerState({ outline: shallowRef<PdfOutline | undefined>(outline) }),
    },
  });
const chooseTab = async (component: ReturnType<typeof mountSidebar>, title: string) => {
  await component
    .findAll('[role="tab"]')
    .find((tab) => tab.text() === title)
    ?.trigger("click");
  await flushPromises();
};

describe("pdfViewerSidebar", () => {
  setupIntersectionObserver();

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    test("switching the sidebar between the outline and the thumbnails", async () => {
      expect.hasAssertions();

      const component = mountSidebar([]);

      expect(component.text()).toContain("This PDF has no outline");

      await chooseTab(component, "Thumbnails");

      expect(component.text()).not.toContain("This PDF has no outline");
      expect(component.findAll("button").some((button) => button.text() === "Page 1")).toBe(true);
    });

    test("choosing a comment tells the dialog a page was chosen", async () => {
      expect.hasAssertions();

      const onChoosePage = vi.fn<() => void>();
      const component = mountSidebar([], [{ contents: "a", pageNumber: 2 }], onChoosePage);
      await chooseTab(component, "Comments");
      await component
        .findAll("button")
        .find((button) => button.text() === "Page 2 a")
        ?.trigger("click");

      expect(onChoosePage).toHaveBeenCalledExactlyOnceWith();
    });
  });
});
