import { KIT_OVERLAY_DIRECTORY } from "#src/services/genshinAssets/kits/constants";
import { readdirSync } from "node:fs";

// One row per kit overlay, named by its file
export const readKitOverlayRows = () =>
  readdirSync(KIT_OVERLAY_DIRECTORY)
    .filter((name) => name.endsWith(".json"))
    .map((name) => `\`${name.slice(0, -".json".length)}\``);
