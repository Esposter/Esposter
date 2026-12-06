import type { ModuleOptions } from "@nuxt/fonts";

import {
  INTER_FONT_FAMILY,
  JETBRAINS_MONO_FONT_FAMILY,
  SIGNIKA_FONT_FAMILY,
  VT323_FONT_FAMILY,
} from "#configuration/constants";

// Every style's faces are named through its style tokens (`UiStyleMap`), which the module's CSS scan does not read, so
// A face would only be loaded on a page whose own stylesheet happens to spell it out. Declared global, their font
// Faces are in the stylesheet every page loads: voxel's pixel face, standard's sans and mono, and the open face the
// Genshin interface sets its lines in
export const fonts: Partial<ModuleOptions> = {
  families: [
    { global: true, name: INTER_FONT_FAMILY, weights: [400, 600] },
    { global: true, name: JETBRAINS_MONO_FONT_FAMILY, weights: [400] },
    { global: true, name: SIGNIKA_FONT_FAMILY, weights: [400, 600] },
    { global: true, name: VT323_FONT_FAMILY },
  ],
};
