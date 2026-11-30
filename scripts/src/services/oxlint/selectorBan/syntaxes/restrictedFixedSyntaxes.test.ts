import { setupSelectorBanSuite } from "#src/services/oxlint/selectorBan/setupSelectorBanSuite.test";
import { RESTRICTED_FIXED_SYNTAXES } from "#src/services/oxlint/selectorBan/syntaxes/restrictedFixedSyntaxes";
import { describe } from "vitest";

describe("restrictedFixedSyntaxes", () => {
  setupSelectorBanSuite({
    entries: RESTRICTED_FIXED_SYNTAXES.bans,
    fixtures: [
      {
        filePath: "fixedLeftZero.vue",
        name: "fixedLeftZero",
        source: "<template>\n  <div fixed left-0 top-0 />\n</template>",
        violations: 1,
      },
      {
        filePath: "fixedDockInset.vue",
        name: "fixedDockInset",
        source: '<template>\n  <div fixed left="[var(--dock-inset-inline-start)]" top-0 />\n</template>',
        violations: 0,
      },
      // A region that is not fixed is positioned by its parent, so the window's edge is none of its business
      {
        filePath: "absoluteLeftZero.vue",
        name: "absoluteLeftZero",
        source: "<template>\n  <div absolute left-0 />\n</template>",
        violations: 0,
      },
    ],
  });
});
