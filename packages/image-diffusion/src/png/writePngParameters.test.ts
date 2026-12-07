import { PNG_CHUNK_OVERHEAD_BYTES } from "#src/constants";
import { writePngParameters } from "#src/png/writePngParameters";
import { describe, expect, test } from "vitest";

// Each chunk is a big-endian length, its four-letter type, its data and a CRC, which the reader here skips
const readChunks = (png: Uint8Array): { data: Uint8Array; type: string }[] => {
  const view = new DataView(png.buffer, png.byteOffset, png.byteLength);
  const chunks: { data: Uint8Array; type: string }[] = [];
  let offset = 8;
  while (offset < png.byteLength) {
    const length = view.getUint32(offset);
    const type = new TextDecoder().decode(png.subarray(offset + 4, offset + 8));
    chunks.push({ data: png.subarray(offset + 8, offset + 8 + length), type });
    offset += length + PNG_CHUNK_OVERHEAD_BYTES;
  }
  return chunks;
};

// An iTXt chunk's keyword ends at a null byte
// Then come a compression flag and method, a language tag and a translated keyword, each null-terminated, and the text
const readText = (data: Uint8Array): [string, string] => {
  const keywordEnd = data.indexOf(0);
  const keyword = new TextDecoder().decode(data.subarray(0, keywordEnd));
  let offset = keywordEnd + 3;
  for (let field = 0; field < 2; field++) offset = data.indexOf(0, offset) + 1;
  return [keyword, new TextDecoder().decode(data.subarray(offset))];
};

describe(writePngParameters, () => {
  // A one-pixel PNG, the form a canvas encodes: its IHDR chunk first, then its IDAT and IEND
  const PNG_BASE64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";

  test("a saved image carries its settings", () => {
    expect.hasAssertions();

    const png = writePngParameters(Uint8Array.fromBase64(PNG_BASE64), {
      "lora:a": "0.5",
      model: "a",
      prompt: "漢",
      seed: "0",
      size: "8",
      steps: "8",
    });
    const chunks = readChunks(png);
    const texts = chunks.filter(({ type }) => type === "iTXt").map(({ data }) => readText(data));

    expect(chunks.map(({ type }) => type)).toStrictEqual([
      "IHDR",
      "iTXt",
      "iTXt",
      "iTXt",
      "iTXt",
      "iTXt",
      "iTXt",
      "IDAT",
      "IEND",
    ]);
    expect(texts).toStrictEqual([
      ["lora:a", "0.5"],
      ["model", "a"],
      ["prompt", "漢"],
      ["seed", "0"],
      ["size", "8"],
      ["steps", "8"],
    ]);
  });

  test.each(["x".repeat(80), " a"])("refuses a keyword the PNG cannot hold: %j", (keyword) => {
    expect.hasAssertions();

    expect(() =>
      writePngParameters(Uint8Array.fromBase64(PNG_BASE64), { [keyword]: "0.5" }),
    ).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Create, name: writePngParameters, a keyword the PNG cannot hold, one to seventy-nine Latin-1 characters]`,
    );
  });
});
