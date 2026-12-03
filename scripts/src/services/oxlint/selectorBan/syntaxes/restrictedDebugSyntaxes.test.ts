import { setupSelectorBanSuite } from "#src/services/oxlint/selectorBan/setupSelectorBanSuite.test";
import { RESTRICTED_DEBUG_SYNTAXES } from "#src/services/oxlint/selectorBan/syntaxes/restrictedDebugSyntaxes";
import { describe } from "vitest";

describe("restrictedDebugSyntaxes", () => {
  const buildCheckSource = "export const getAlpha = () => (IS_PRODUCTION ? 0 : 0.7);";

  setupSelectorBanSuite({
    entries: RESTRICTED_DEBUG_SYNTAXES.bans,
    fixtures: [
      {
        filePath: "app/services/dungeons/tilemap/alpha.ts",
        name: "serviceAlpha",
        source: buildCheckSource,
        violations: 1,
      },
      {
        filePath: "app/store/dungeons/world/flag.ts",
        name: "storeFlag",
        source: "export const flag = IS_NUXT_DEVELOPMENT;",
        violations: 1,
      },
      {
        filePath: "app/components/Dungeons/World/Layer.vue",
        name: "componentFlag",
        source: '<script setup lang="ts">\nconst isDev = IS_DEVELOPMENT;\n</script>',
        violations: 1,
      },
      { filePath: "app/store/debug.ts", name: "debugStore", source: buildCheckSource, violations: 0 },
      { filePath: "app/services/message/alpha.ts", name: "otherFeature", source: buildCheckSource, violations: 0 },
    ],
  });
});
