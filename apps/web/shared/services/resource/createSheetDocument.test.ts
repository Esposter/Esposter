import { describe } from "vitest";

// The document sizes the benches time, in bytes
export const BENCH_DOCUMENT_BYTE_COUNTS = [1_000_000, 10_000_000];
// Rows of a Sheet-like document, the one resource type that reaches these sizes
export const createSheetDocument = (byteCount: number, editedIndex = -1) =>
  JSON.stringify({
    rows: Array.from({ length: Math.floor(byteCount / 64) }, (_value, index) => ({
      data: { a: index, b: index === editedIndex ? "edited" : `${index % 97}` },
      id: `${index}`,
    })),
  });

describe.todo("createSheetDocument");
