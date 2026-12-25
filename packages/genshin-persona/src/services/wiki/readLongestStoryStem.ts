import { readWikiStoryLines } from "#src/services/wiki/readWikiStoryLines";

// A character the reference selection could not measure is spoken from the longest story line the wiki lists —
// Spoken, never silent; a stem is the same in every dub, so the English page names it
export const readLongestStoryStem = async (name: string): Promise<string> => {
  const lines = await readWikiStoryLines(name);
  const [longest] = lines.toSorted((firstLine, secondLine) => secondLine.text.length - firstLine.text.length);
  return longest?.stem ?? "";
};
