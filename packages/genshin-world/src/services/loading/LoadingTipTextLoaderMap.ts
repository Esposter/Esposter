import { GameDataset } from "#src/models/data/GameDataset";
import { createTextLoaderMap } from "#src/services/data/createTextLoaderMap";

// The loading screens' tips by text id, in each language, as `pnpm -C scripts genshin:assets loading-screens` writes
// Them. Each is fetched by its key, so a page downloads only the language it shows
export const LoadingTipTextLoaderMap = createTextLoaderMap(GameDataset.LoadingTipText);
