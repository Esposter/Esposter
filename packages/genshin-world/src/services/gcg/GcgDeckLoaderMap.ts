import { GameDataKeys } from "#src/generated/gameDataKeys";
import { readGameData } from "#src/services/data/readGameData";
import { z } from "zod";

// The loader of each opponent deck's slice by the deck's id in the game's table, for each deck the lock publishes as
// `genshin:assets gcg` writes it. A slice is fetched by its key, so a deck's cards are read only once a duel is set up
// With it
export const GcgDeckLoaderMap: ReadonlyMap<number, (gameDataBaseUrl: string) => Promise<unknown>> = new Map(
  Object.values(GameDataKeys.gcg).flatMap((key) => {
    const deckId = /^gcg\/deck(?<deckId>\d+)$/u.exec(key)?.groups?.deckId;
    return deckId === undefined
      ? []
      : [[Number(deckId), (gameDataBaseUrl: string) => readGameData(gameDataBaseUrl, key, z.unknown())] as const];
  }),
);
