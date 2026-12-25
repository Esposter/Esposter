import { MAX_WIKI_TITLES_PER_QUERY } from "#src/services/shared/constants";
import { chunk, takeOne } from "@esposter/shared";
import { VoiceLanguage } from "genshin-persona/src/models/VoiceLanguage.ts";
import { getWikiFileTitle } from "genshin-persona/src/services/wiki/getWikiFileTitle.ts";
import { readWikiFileUrls } from "genshin-persona/src/services/wiki/readWikiFileUrls.ts";

// Every character's reference stem, asked of the wiki in every dub: a stem was measured in one dub and serves the
// Others by the template's rule, and a line the wiki renamed or never dubbed is a character the plugin would
// Fall silent on. One title per character and dub, batched as the API takes them
export const readMissingReferences = async (characterNameStemMap: Map<string, string>): Promise<string[]> => {
  const titleLabelMap = new Map<string, string>();
  for (const language of Object.values(VoiceLanguage))
    for (const [name, stem] of characterNameStemMap)
      titleLabelMap.set(getWikiFileTitle(stem, language), `${name} (${language})`);
  const titleList = [...titleLabelMap.keys()];
  // The batches are independent requests, so they overlap
  const batches = chunk(titleList, MAX_WIKI_TITLES_PER_QUERY);
  const urlPages = await Promise.all(batches.map((batch) => readWikiFileUrls(batch)));
  return batches.flatMap((batch, index) =>
    batch
      .filter((title) => !takeOne(urlPages, index).has(title))
      .map((title) => `${titleLabelMap.get(title)}: ${title}`),
  );
};
