// Copied from `genshin-text` by `pnpm -C scripts genshin:text write`, never edited by hand
/* oxlint-disable selector-ban/no-restricted-syntax -- exception: every language but English is its own chunk: the map
   is the entry every reader loads, so its dynamic imports keep the fourteen languages a page does not show out of the
   eager graph */
import type { GameText } from "#src/generated/genshinText/models/GameText";

import English from "#src/generated/genshinText/generated/text/English.json" with { type: "json" };
import { GameLanguage } from "#src/generated/genshinText/models/GameLanguage";

// Written by `pnpm -C scripts genshin:text write`, never by hand.
export const ENGLISH_GAME_TEXT: GameText = English;
export const GameLanguageGameTextLoaderMap: Record<GameLanguage, () => Promise<GameText>> = {
  [GameLanguage.ChineseSimplified]: async () =>
    (await import("#src/generated/genshinText/generated/text/ChineseSimplified.json", { with: { type: "json" } }))
      .default,
  [GameLanguage.ChineseTraditional]: async () =>
    (await import("#src/generated/genshinText/generated/text/ChineseTraditional.json", { with: { type: "json" } }))
      .default,
  [GameLanguage.English]: () => Promise.resolve(ENGLISH_GAME_TEXT),
  [GameLanguage.French]: async () =>
    (await import("#src/generated/genshinText/generated/text/French.json", { with: { type: "json" } })).default,
  [GameLanguage.German]: async () =>
    (await import("#src/generated/genshinText/generated/text/German.json", { with: { type: "json" } })).default,
  [GameLanguage.Indonesian]: async () =>
    (await import("#src/generated/genshinText/generated/text/Indonesian.json", { with: { type: "json" } })).default,
  [GameLanguage.Italian]: async () =>
    (await import("#src/generated/genshinText/generated/text/Italian.json", { with: { type: "json" } })).default,
  [GameLanguage.Japanese]: async () =>
    (await import("#src/generated/genshinText/generated/text/Japanese.json", { with: { type: "json" } })).default,
  [GameLanguage.Korean]: async () =>
    (await import("#src/generated/genshinText/generated/text/Korean.json", { with: { type: "json" } })).default,
  [GameLanguage.Portuguese]: async () =>
    (await import("#src/generated/genshinText/generated/text/Portuguese.json", { with: { type: "json" } })).default,
  [GameLanguage.Russian]: async () =>
    (await import("#src/generated/genshinText/generated/text/Russian.json", { with: { type: "json" } })).default,
  [GameLanguage.Spanish]: async () =>
    (await import("#src/generated/genshinText/generated/text/Spanish.json", { with: { type: "json" } })).default,
  [GameLanguage.Thai]: async () =>
    (await import("#src/generated/genshinText/generated/text/Thai.json", { with: { type: "json" } })).default,
  [GameLanguage.Turkish]: async () =>
    (await import("#src/generated/genshinText/generated/text/Turkish.json", { with: { type: "json" } })).default,
  [GameLanguage.Vietnamese]: async () =>
    (await import("#src/generated/genshinText/generated/text/Vietnamese.json", { with: { type: "json" } })).default,
};
