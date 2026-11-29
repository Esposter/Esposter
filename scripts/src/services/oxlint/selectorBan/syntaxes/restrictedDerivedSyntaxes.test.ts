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
        filePath: "upsertDerivedCountSet.ts",
        name: "an upsert's set of a derived key is refused by lint",
        source:
          'await db.insert(postsInPost).values({ id: "" }).onConflictDoUpdate({ set: { commentCount: 0 }, target: postsInPost.id });',
        violations: 1,
      },
      {
        filePath: "quotedDerivedCountSet.ts",
        name: "a set of a quoted derived key is refused by lint",
        source: 'await db.update(postsInPost).set({ "likeCount": 1 }).where(eq(postsInPost.id, ""));',
        violations: 1,
      },
      {
        filePath: "counterSet.ts",
        name: "a set of a counter outside its helper is refused by lint",
        source: 'await db.update(usersInAuth).set({ storageBytesUsed: 0 }).where(eq(usersInAuth.id, ""));',
        violations: 1,
      },
      {
        filePath: "assignedSet.ts",
        name: "a set of an assigned value outside its helper is refused by lint",
        source: 'await db.update(resourcesInResource).set({ contentSize: 0 }).where(eq(resourcesInResource.id, ""));',
        violations: 1,
      },
      {
        filePath: "helperCounterSet.ts",
        name: "a counter written through its helper is left alone",
        source:
          'await db.update(usersInAuth).set(applyCounterDelta(usersInAuth.storageBytesUsed, 1)).where(eq(usersInAuth.id, ""));',
        violations: 0,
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
