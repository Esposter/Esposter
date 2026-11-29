import { createPngChunk } from "#src/png/createPngChunk";

// An international text chunk (`iTXt`) carries its text as UTF-8, so a prompt in any script survives, where a `tEXt`
// Chunk holds only Latin-1. It is uncompressed, with an empty language tag and translated keyword: five zero bytes
// Follow the keyword, which are the null ending it, the compression flag and method, and the two empty fields
export const createTextChunk = (keyword: string, text: string): Uint8Array => {
  const keywordBytes = Uint8Array.from(keyword, (character) => character.codePointAt(0) ?? 0);
  const textBytes = new TextEncoder().encode(text);
  const data = new Uint8Array(keywordBytes.byteLength + 5 + textBytes.byteLength);
  data.set(keywordBytes, 0);
  data.set(textBytes, keywordBytes.byteLength + 5);
  return createPngChunk("iTXt", data);
};
