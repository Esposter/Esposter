import { setupSelectorBanSuite } from "#src/services/oxlint/selectorBan/setupSelectorBanSuite.test";
import { RESTRICTED_DERIVED_SYNTAXES } from "#src/services/oxlint/selectorBan/syntaxes/restrictedDerivedSyntaxes";
import { describe } from "vitest";

describe("restrictedDerivedSyntaxes", () => {
  setupSelectorBanSuite({
    entries: RESTRICTED_DERIVED_SYNTAXES.bans,
    fixtures: [
      {
        filePath: "derivedCountSet.ts",
        name: "A set of a derived key outside the helpers is refused by lint",
        source: 'await db.update(postsInPost).set({ likeCount: 1 }).where(eq(postsInPost.id, ""));',
        violations: 1,
      },
      {
        filePath: "plainFieldSet.ts",
        name: "a set of a plain field is left alone",
        source: 'await db.update(postsInPost).set({ title: "" }).where(eq(postsInPost.id, ""));',
        violations: 0,
      },
    ],
  });
});
