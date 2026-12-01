import type { NoteTextCounts } from "#src/models/resource/note/NoteTextCounts";
import type { Node } from "@tiptap/pm/model";

import { EN_US_WORD_SEGMENTER } from "#src/services/resource/note/constants";

// A block boundary reads as a space, so the last word of one paragraph and the first of the next are two words
export const getNoteTextCounts = (doc: Node, from: number, to: number): NoteTextCounts => {
  const text = doc.textBetween(from, to, " ");
  // Each count is one pass over the text, which allocates no array of segments or code points
  let words = 0;
  for (const { isWordLike } of EN_US_WORD_SEGMENTER.segment(text)) if (isWordLike) words += 1;
  // A string's iteration yields code points, the unit the count names
  let characters = 0;
  for (const _ of text) characters += 1;
  return { characters, words };
};
