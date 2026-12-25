import type { WikiStoryLine } from "#src/models/WikiStoryLine";

import { getPlainLineText } from "#src/services/replies/getPlainLineText";
import { getWikiFileStem } from "#src/services/wiki/getWikiFileStem";
import { parseWikiTemplateLines } from "#src/services/wiki/parseWikiTemplateLines";
import { sliceWikiTemplate } from "#src/services/wiki/sliceWikiTemplate";

// The story template holds the lines a reply is spoken in the register of; the combat template after it is left
// Out, and a page without one lists no lines
const STORY_TEMPLATE_START = "{{VO/Story";
const FILE_FIELD = "file";
const CHARACTER_REGEX = /\|character\s*=\s*(?<character>.*)/u;
// The template's own placeholder, which every title and file name carry the character's name through
const CHARACTER_PLACEHOLDER = "{character}";
// Every story line the English voice-over page lists, with the stem its clip is filed under in every dub: the
// Source both the reference selection measures over and the plugin fetches a reference from. The words a spinner
// Shows are the game's own, never these
export const parseWikiStoryLines = (wikitext: string): WikiStoryLine[] => {
  const template = sliceWikiTemplate(wikitext, STORY_TEMPLATE_START);
  const character = CHARACTER_REGEX.exec(template)?.groups?.character?.trim() ?? "";
  return parseWikiTemplateLines(template, FILE_FIELD)
    .map(({ file, text, title }) => ({
      stem: getWikiFileStem(file, CHARACTER_PLACEHOLDER, character),
      text: getPlainLineText(text),
      title: title.replaceAll(CHARACTER_PLACEHOLDER, character).trim(),
    }))
    .filter(({ stem, title }) => stem && title);
};
