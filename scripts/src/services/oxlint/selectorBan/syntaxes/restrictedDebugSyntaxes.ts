import type { SelectorBanList } from "#src/models/oxlint/selectorBan/SelectorBanList";

import { TEST_FILE_PATTERNS, VUE_PACKAGES } from "#src/services/oxlint/selectorBan/constants";

// The game's own folders in the Nuxt app: what a debug build changes there is a channel the debug store answers, so the
// Build is asked in one place, the store, and never beside the thing that is drawn
export const RESTRICTED_DEBUG_SYNTAXES: SelectorBanList = {
  bans: [
    {
      message:
        "Read a debug channel from the debug store instead of asking the build: the store is the one place that does. See the debug-channels page.",
      selector: "Identifier[name=/^IS_(PRODUCTION|DEVELOPMENT|NUXT_DEVELOPMENT)$/]",
    },
  ],
  excludeFiles: [...TEST_FILE_PATTERNS, "**/*.d.ts"],
  files: [
    `${VUE_PACKAGES}/**/app/components/Dungeons/**/*.vue`,
    `${VUE_PACKAGES}/**/app/composables/dungeons/**/*.ts`,
    `${VUE_PACKAGES}/**/app/models/dungeons/**/*.ts`,
    `${VUE_PACKAGES}/**/app/services/dungeons/**/*.ts`,
    `${VUE_PACKAGES}/**/app/store/dungeons/**/*.ts`,
  ],
};
