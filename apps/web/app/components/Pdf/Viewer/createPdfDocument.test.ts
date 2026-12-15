import type { PDFDocumentProxy } from "pdfjs-dist";

import { describe, vi } from "vitest";

// No card comes into view of the rail here, so no page is drawn and the document needs no page of its own
export const createPdfDocument = (numPages: number) =>
  ({ getPage: vi.fn<PDFDocumentProxy["getPage"]>(), numPages }) as unknown as PDFDocumentProxy;

describe.todo("createPdfDocument");
