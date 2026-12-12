// @vitest-environment nuxt
import type { FileEntity } from "@esposter/db-schema";
import type { PDFDocumentLoadingTask, PDFDocumentProxy, PDFPageProxy } from "pdfjs-dist";
import type { PdfApi, PdfRenderer } from "vue-pdfjs-headless";

import { MimeType } from "#shared/models/file/MimeType";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import MessageModelFileRendererPdf from "#src/components/Message/Model/FileRenderer/Pdf.vue";
import { UiDialogPlacement } from "#src/models/ui/UiDialogPlacement";
import { loadPdfRenderer } from "#src/services/pdf/loadPdfRenderer";
import { UiDialogFrameClassMap } from "#src/services/ui/UiDialogFrameClassMap";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { afterEach, describe, expect, test, vi } from "vitest";

// Neither the thumbnail nor the viewer draws in this file, which asserts the shell around them and when the dialog
// Exists. The renderer never loads, so the document is never requested and each component stays at its loading state
vi.mock(import("#src/services/pdf/loadPdfRenderer"), () => ({
  loadPdfRenderer: vi.fn<typeof loadPdfRenderer>(() => new Promise(() => {})),
}));

describe("messageModelFileRendererPdf", () => {
  const filename = "filename";
  const file: Pick<FileEntity, "filename" | "hasThumbnail" | "id" | "isSpoiler" | "mimetype" | "size"> = {
    filename,
    hasThumbnail: false,
    id: v7(),
    isSpoiler: false,
    mimetype: MimeType.Pdf,
    size: 1,
  };
  const url = "/document.pdf";
  const mountPdf = (isPreview: boolean, mountedUrl = "") =>
    mountSuspendedInHost(MessageModelFileRendererPdf, {
      attachTo: document.body,
      props: { file, isPreview, url: mountedUrl },
    });

  // The viewer holds a closed watermark dialog of its own, so the viewer is the dialog the file's name titles
  const findViewerDialog = () =>
    [...document.body.querySelectorAll("dialog")].find(
      (dialog) => dialog.querySelector("h2")?.textContent === filename,
    );
  const openViewer = async () => {
    const component = await mountPdf(false);
    await component.find("canvas").trigger("click");
  };

  afterEach(() => {
    document.body.innerHTML = "";
  });

  // A preview is a thumbnail inside a message row — clicking it opens the message, not a viewer, so the dialog
  // Must not exist to be opened at all
  test("a preview opens nothing", async () => {
    expect.hasAssertions();

    await mountPdf(true);

    expect(document.body.querySelector("dialog")).toBeNull();
  });

  // The viewer is the whole body, so the dialog is action-less — it has nothing to confirm and nothing to cancel, and
  // Its title bar still gives it a title and a way out that is not clicking the backdrop
  test("opens the viewer as a dialog with no footer and a close button", async () => {
    expect.hasAssertions();

    await openViewer();
    const viewerDialog = findViewerDialog();

    expect(viewerDialog).toBeDefined();
    expect(viewerDialog?.querySelector(":scope > section > footer")).toBeNull();
    expect(viewerDialog?.querySelector('[aria-label="Close"]')).not.toBeNull();
  });

  // The viewer fills its dialog's body, and a body fills only a frame that stands at a height, so the frame is tall
  test("the viewer's frame stands at a definite height", async () => {
    expect.hasAssertions();

    await openViewer();
    const viewerDialog = findViewerDialog();

    expect(viewerDialog?.querySelector(":scope > section")?.classList).toContain(
      UiDialogFrameClassMap[UiDialogPlacement.Middle].tallHeight,
    );
  });

  test("opening the viewer from the keyboard", async () => {
    expect.hasAssertions();

    const component = await mountPdf(false);
    await component.get('[role="button"]').trigger("keydown", { key: "Enter" });

    expect(document.body.querySelector("dialog h2")?.textContent).toBe(filename);
  });

  // The read link is re-minted before it expires, and an open viewer would lose its page, its zoom and the password
  // If the document were loaded again from the new link
  test("a re-minted link keeps the loaded document", async () => {
    expect.hasAssertions();

    // The first page never arrives while the test runs, so the thumbnail draws nothing from the document it is handed.
    // It is refused once the test is done, so the draw waiting on it settles before the shared setup's drain
    const { promise: firstPage, reject: refuseFirstPage } = Promise.withResolvers<PDFPageProxy>();
    const pdfDocument = { getPage: (_pageNumber: number) => firstPage } as PDFDocumentProxy;
    const task = {
      destroy: vi.fn<PDFDocumentLoadingTask["destroy"]>(() => Promise.resolve()),
      promise: Promise.resolve(pdfDocument),
    } as unknown as PDFDocumentLoadingTask;
    const getDocument = vi.fn<PdfApi["getDocument"]>(() => task);
    const renderer: PdfRenderer = {
      api: { getDocument, GlobalWorkerOptions: { workerSrc: "" } } as unknown as PdfApi,
      cMapUrl: "",
      standardFontDataUrl: "",
      wasmUrl: "",
      workerSrc: "",
    };
    vi.mocked(loadPdfRenderer).mockResolvedValueOnce(renderer);
    // The viewer is mounted under a parent that owns its url, since a host's props cannot be changed after mounting
    const mountedUrl = ref(url);
    await mountSuspendedInHost(
      defineComponent({
        render: () => h(MessageModelFileRendererPdf, { file, isPreview: false, url: mountedUrl.value }),
      }),
      { attachTo: document.body },
    );
    await flushPromises();
    mountedUrl.value = `${url}?sig=`;
    await flushPromises();

    expect(getDocument).toHaveBeenCalledExactlyOnceWith({
      cMapPacked: true,
      cMapUrl: "",
      standardFontDataUrl: "",
      url,
      wasmUrl: "",
    });

    refuseFirstPage(new InvalidOperationError(Operation.Read, "getPage", "the test is done"));
  });
});
