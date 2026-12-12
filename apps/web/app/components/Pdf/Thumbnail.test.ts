// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import PdfThumbnail from "#src/components/Pdf/Thumbnail.vue";
import { describe, expect, test } from "vitest";

describe("pdfThumbnail", () => {
  // A PDF that fails to load hides its page and says so, since no page is drawn to show
  test("a PDF that fails to load says so in place of its page", async () => {
    expect.hasAssertions();

    const component = await mountSuspendedInHost(PdfThumbnail, { attachTo: document.body, props: { isFailed: true } });

    expect(component.text()).toContain("The PDF could not be loaded.");
    expect(component.find("canvas").isVisible()).toBe(false);
  });
});
