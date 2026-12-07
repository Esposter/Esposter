import { buildTextChunks } from "#src/services/genshinText/buildTextChunks";
import { readNameTextIds } from "#src/services/genshinText/readNameTextIds";
import { GameLanguages } from "genshin-text";
import { GameDataset } from "genshin-world/definitions";

// Every name the world's data cites by text id is published into the world's own chunk per language. The ids are every
// `nameTextId` in the published records and the data files, found by `readNameTextIds`, so a new source needs no entry
// Here. A coloured description keeps its colour tags, which the screen that shows it splits into runs
export const buildNames = async (): Promise<{ notes: string[]; objects: Record<string, unknown> }> => {
  const { colorTextIds, textIds } = await readNameTextIds();
  const { notes, objects } = buildTextChunks(GameDataset.NameText, textIds, new Set(colorTextIds));
  notes.push(`${textIds.length} names written in ${GameLanguages.length} languages`);
  return { notes, objects };
};
