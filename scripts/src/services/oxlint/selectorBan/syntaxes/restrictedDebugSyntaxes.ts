import type { SelectorBanList } from "#src/models/oxlint/selectorBan/SelectorBanList";

import { TEST_FILE_PATTERNS, VUE_PACKAGES } from "#src/services/oxlint/selectorBan/constants";

// The game's own folders in the Nuxt app, where nothing is drawn or changed for a debug build: development tools answer
// An agent with data
export const RESTRICTED_DEBUG_SYNTAXES: SelectorBanList = {
  bans: [
    {
      message:
        "Never branch game code on the build: a development tool is a command an agent runs. See the ai-native-tooling skill.",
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
