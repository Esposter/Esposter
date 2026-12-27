import type { AssetFile } from "#src/models/genshinAssets/world/AssetFile";

// The one key a file of the game's blocks is held by across the asset index and the CAB map: its block and its offset
export const toFileKey = ({ block, offset }: AssetFile): string => `${block}@${offset}`;
