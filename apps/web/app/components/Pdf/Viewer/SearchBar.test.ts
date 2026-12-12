// @vitest-environment happy-dom
import { mountInHost } from "#shared/test/mountInHost.test";
import { createPdfViewerState } from "#src/components/Pdf/Viewer/createPdfViewerState.test";
import PdfViewerSearchBar from "#src/components/Pdf/Viewer/SearchBar.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { flushPromises } from "@vue/test-utils";
import { describe, expect, test } from "vitest";

const mountSearchBar = (viewer = createPdfViewerState()) => mountInHost(PdfViewerSearchBar, { props: { viewer } });

describe("pdfViewerSearchBar", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    test("pressing Enter goes to the next match", async () => {
      expect.hasAssertions();

      const viewer = createPdfViewerState({ matchesCount: ref({ current: 1, total: 3 }) });
      const component = mountSearchBar(viewer);
      await component.get("form").trigger("submit");
      await flushPromises();

      expect(viewer.findNext).toHaveBeenCalledExactlyOnceWith();
    });

    test("searching for a word", () => {
      expect.hasAssertions();

      const component = mountSearchBar(
        createPdfViewerState({ matchesCount: ref({ current: 2, total: 5 }), searchQuery: ref("a") }),
      );

      expect(component.get('[aria-live="polite"]').text()).toBe("2 of 5");
    });

    test("searching for a word the PDF does not hold", () => {
      expect.hasAssertions();

      const component = mountSearchBar(
        createPdfViewerState({
          isNotFound: ref(true),
          matchesCount: ref({ current: 0, total: 0 }),
          searchQuery: ref("b"),
        }),
      );

      expect(component.get('[aria-live="polite"]').text()).toBe("No matches");
      expect(component.get('[aria-label="Next match"]').attributes("disabled")).toBeDefined();
    });
  });
});
