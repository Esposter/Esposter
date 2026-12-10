// @vitest-environment happy-dom
import type { PdfOutline } from "vue-pdfjs-headless";

import { flattenOutline } from "#src/services/pdf/flattenOutline";
import { describe, expect, test } from "vitest";

const createNode = (title: string, items: PdfOutline = []): PdfOutline[number] => ({
  bold: false,
  color: new Uint8ClampedArray(),
  count: undefined,
  dest: title,
  italic: false,
  items,
  newWindow: undefined,
  title,
  unsafeUrl: undefined,
  url: null,
});

describe(flattenOutline, () => {
  test("a nested entry follows its parent one level deeper", () => {
    expect.hasAssertions();

    const outline = [createNode("a", [createNode("b")]), createNode("c")];

    expect(flattenOutline(outline).map(({ depth, item, key }) => [key, depth, item.title])).toStrictEqual([
      ["0", 0, "a"],
      ["0.0", 1, "b"],
      ["1", 0, "c"],
    ]);
  });

  test("keys stay unique across depths and indexes past ten", () => {
    expect.hasAssertions();

    const tenth = Array.from({ length: 10 }, (_value, index) => createNode("a"));
    const outline = [createNode("a", [createNode("b")]), ...tenth];
    const keys = flattenOutline(outline).map(({ key }) => key);

    expect(new Set(keys).size).toBe(keys.length);
    expect(keys).toContain("10");
  });
});
