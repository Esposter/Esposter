import { setupSelectorBanSuite } from "#src/services/oxlint/selectorBan/setupSelectorBanSuite.test";
import { RESTRICTED_INSTANCE_SYNTAXES } from "#src/services/oxlint/selectorBan/syntaxes/restrictedInstanceSyntaxes";
import { describe } from "vitest";

describe("restrictedInstanceSyntaxes", () => {
  setupSelectorBanSuite({
    entries: RESTRICTED_INSTANCE_SYNTAXES.bans,
    fixtures: [
      { filePath: "instance.ts", name: "instance", source: "export const a = getCurrentInstance();", violations: 1 },
      { filePath: "scope.ts", name: "scope", source: "export const a = getCurrentScope();", violations: 0 },
      {
        filePath: "instance.vue",
        name: "instanceInComponent",
        source: `<script setup lang="ts">\nconst a = getCurrentInstance();\n</script>`,
        violations: 1,
      },
    ],
  });
});
