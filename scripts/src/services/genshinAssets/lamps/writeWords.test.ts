import { describe } from "vitest";

const WORD = 4;
// A record's words one after another, a whole number as an integer and an object's as the float it holds
export const writeWords = (...words: ({ float: number } | number)[]): Buffer => {
  const bytes = Buffer.alloc(words.length * WORD);
  for (const [index, word] of words.entries())
    if (typeof word === "number") bytes.writeInt32LE(word, index * WORD);
    else bytes.writeFloatLE(word.float, index * WORD);
  return bytes;
};

describe.todo("writeWords");
