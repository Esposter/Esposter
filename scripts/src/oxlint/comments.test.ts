import { setupPluginSuite } from "#src/services/oxlint/shared/setupPluginSuite.test";
import { describe, expect, test } from "vitest";

describe("comments", () => {
  const NEXT_LINE_DIRECTIVE = "oxlint-disable-next-line";
  const CAPITALISED = "AB";
  const IDENTIFIER = "aB";
  const PREFIXED = "GetA";
  const FILE_DIRECTIVE = "oxlint-disable";
  const LINE_DIRECTIVE = "oxlint-disable-line";
  // The line counts from its first column, so a `// ` lead is part of the width the formatter's printWidth sets
  const AT_WIDTH = "a".repeat(117);
  const OVER_WIDTH = "a".repeat(118);
  const CAPITALISED_IDENTIFIER_RULE = "comments/no-capitalized-identifier";
  const DIRECTIVE_REASON_RULE = "comments/require-directive-reason";
  const OVER_WIDTH_RULE = "comments/no-over-width-comment";
  const REPEATED_DIRECTIVE_RULE = "comments/no-repeated-disable-next-line";
  const TRAILING_RULE = "comments/no-trailing-comment";
  const PADDED_RULE = "comments/no-padded-comment";
  const FIXTURES = [
    {
      name: "opensOnCapitalisedDeclaration",
      source: `// A\n// ${CAPITALISED} b\nexport const ${IDENTIFIER} = 0;`,
      violations: 1,
    },
    {
      name: "opensOnCapitalisedImport",
      source: `import { ${IDENTIFIER} } from "a";\n// A\n// ${CAPITALISED} b\n${IDENTIFIER}();`,
      violations: 1,
    },
    { name: "opensOnCapitalisedReference", source: `// A\n// ${CAPITALISED} b\n${IDENTIFIER}();`, violations: 1 },
    { name: "opensOnCapitalisedMember", source: `// A\n// ${CAPITALISED} b\na.${IDENTIFIER}();`, violations: 1 },
    { name: "opensOnCapitalisedSnakeCase", source: `// A\n// A_b c\nexport const a_b = 0;`, violations: 1 },
    // A function prefix and a capital spell a name wherever it is declared, at a sentence start as much as mid-sentence
    { name: "opensOnForeignPrefixedName", source: `// A\n// ${PREFIXED} b\nexport const b = 0;`, violations: 1 },
    { name: "opensSentenceOnPrefixedName", source: `// ${PREFIXED} b\nexport const b = 0;`, violations: 1 },
    { name: "opensOnPrefixedWord", source: `// A\n// Getting b\nexport const b = 0;`, violations: 0 },
    // A single lowercase word reads the same capitalised as the prose word it also is
    { name: "opensOnCapitalisedWord", source: `// A\n// Value b\nexport const value = 0;`, violations: 0 },
    // The capitalised spelling is itself a name in the file, so the comment may mean it
    {
      name: "opensOnPascalCaseName",
      source: `// A\n// ${CAPITALISED} b\nexport class ${CAPITALISED} {}\nexport const ${IDENTIFIER} = 0;`,
      violations: 0,
    },
    // A sentence start may open on a proper name the file binds camel-cased, as `PageBuilder` is imported `pageBuilder`
    {
      name: "opensSentenceOnName",
      source: `// A.\n// ${CAPITALISED} b\nexport const ${IDENTIFIER} = 0;`,
      violations: 0,
    },
    { name: "opensFirstLineOnName", source: `// ${CAPITALISED} b\nexport const ${IDENTIFIER} = 0;`, violations: 0 },
    // The gap between the two runs is no-padded-comment's one report; the sentence it breaks is not reported
    {
      name: "opensAfterGapOnName",
      source: `// A\n\n// ${CAPITALISED} b\nexport const ${IDENTIFIER} = 0;`,
      violations: 1,
    },
    // A name the file never spells is the ledger grep's, since nothing in the file says it was ever lowercase
    { name: "opensOnForeignName", source: `// A\n// ${CAPITALISED} b\nexport const b = 0;`, violations: 0 },
    // A backtick is the spelling the linter leaves alone
    {
      name: "opensOnBacktickedName",
      source: `// A\n// \`${IDENTIFIER}\` b\nexport const ${IDENTIFIER} = 0;`,
      violations: 0,
    },
    { name: "namesMidLine", source: `// A ${IDENTIFIER} b\nexport const ${IDENTIFIER} = 0;`, violations: 0 },
    // A path or URL is recognised by its shape, which a slash between two words lacks
    { name: "opensOnCapitalisedUrl", source: `// A://b\nexport const a = 0;`, violations: 1 },
    { name: "opensOnCapitalisedPath", source: `// A/b/c\nexport const a = 0;`, violations: 1 },
    { name: "opensOnCapitalisedFile", source: `// A/b.c\nexport const a = 0;`, violations: 1 },
    { name: "opensOnSlashedWords", source: `// A/b\nexport const a = 0;`, violations: 0 },
    { name: "opensOnUrl", source: `// a://b\nexport const a = 0;`, violations: 0 },
    // A block comment is not capitalised, so whatever it opens on was written that way
    { name: "opensBlockOnName", source: `/* A\n ${CAPITALISED} b */\nexport const ${IDENTIFIER} = 0;`, violations: 0 },
    {
      name: "fileWithoutReason",
      source: `/* ${FILE_DIRECTIVE} a/b */
export const a = 0;`,
      violations: 1,
    },
    { name: "sameLineWithoutReason", source: `void 0; // ${LINE_DIRECTIVE} no-void`, violations: 1 },
    {
      name: "nextLineWithoutReason",
      source: `// ${NEXT_LINE_DIRECTIVE} no-void
void 0;`,
      violations: 1,
    },
    // A bare directive switches this rule off with every other, so it is the one shape no rule of either linter sees
    {
      name: "bareFileDirective",
      source: `/* oxlint-disable */
export const a = 0;`,
      violations: 0,
    },
    // A separator with nothing after it states no reason
    {
      name: "emptyReason",
      source: `// ${NEXT_LINE_DIRECTIVE} no-void --
void 0;`,
      violations: 1,
    },
    {
      name: "nextLineWithReason",
      source: `// ${NEXT_LINE_DIRECTIVE} no-void -- a
void 0;`,
      violations: 0,
    },
    {
      name: "fileWithReason",
      source: `/* ${FILE_DIRECTIVE} a/b -- a */
export const a = 0;`,
      violations: 0,
    },
    // The reason may wrap onto the block comment's next line
    {
      name: "blockReasonWraps",
      source: `/* oxlint-disable a/b --
 a */
export const a = 0;`,
      violations: 0,
    },
    // Closing a range is not a directive that needs defending
    {
      name: "enableDirective",
      source: `/* oxlint-enable a/b */
export const a = 0;`,
      violations: 0,
    },
    // Prose naming a directive mid-sentence is not one
    {
      name: "namesDirectiveMidLine",
      source: `// A carries an ${FILE_DIRECTIVE}
export const a = 0;`,
      violations: 0,
    },
    { name: "trailsCode", source: `export const a = 0; // A`, violations: 1 },
    { name: "trailsOpeningBrace", source: `export const a = { // A\n  b: 0,\n};`, violations: 1 },
    { name: "ownLine", source: `// A\nexport const a = 0;`, violations: 0 },
    { name: "indentedOwnLine", source: `export const a = () => {\n  // A\n  return 0;\n};`, violations: 0 },
    // A block comment is not a `//` line — the `@vue-ignore` block a props interface needs inline is one
    { name: "trailingBlock", source: `export const a = 0; /* A */`, violations: 0 },
    // A same-line directive names the line it sits on
    {
      name: "sameLineDirective",
      source: `export const a = 0; // ${LINE_DIRECTIVE} no-magic-numbers -- A`,
      violations: 0,
    },
    // The formatter hangs a comment on a ternary branch after its operator
    {
      name: "ternaryBranch",
      source: `export const a = b
  ? // A
    0
  : // B
    1;`,
      violations: 0,
    },
    // A `//` inside a string is not a comment
    { name: "slashesInString", source: `export const a = "https://a";`, violations: 0 },
    // The second occurrence is reported, and the fix collapses both into one file-level directive on the first line
    {
      fixed: `/* oxlint-disable no-void -- a; b */\nvoid 0;\nvoid 1;`,
      name: "twoOccurrencesCollapse",
      source: `// ${NEXT_LINE_DIRECTIVE} no-void -- a\nvoid 0;\n// ${NEXT_LINE_DIRECTIVE} no-void -- b\nvoid 1;`,
      violations: 1,
    },
    {
      fixed: `/* oxlint-disable no-void -- a; b; c */\nvoid 0;\nvoid 1;\nvoid 2;`,
      name: "threeOccurrencesCollapse",
      source: `// ${NEXT_LINE_DIRECTIVE} no-void -- a\nvoid 0;\n// ${NEXT_LINE_DIRECTIVE} no-void -- b\nvoid 1;\n// ${NEXT_LINE_DIRECTIVE} no-void -- c\nvoid 2;`,
      violations: 2,
    },
    // The directives sit inside a function, so their removal takes their indentation with them
    {
      fixed: `/* oxlint-disable no-void -- a; b */\nexport const a = () => {\n  void 0;\n  void 1;\n};`,
      name: "indentedOccurrencesCollapse",
      source: `export const a = () => {\n  // ${NEXT_LINE_DIRECTIVE} no-void -- a\n  void 0;\n  // ${NEXT_LINE_DIRECTIVE} no-void -- b\n  void 1;\n};`,
      violations: 1,
    },
    // The file-level directive goes after a shebang, which stays the first line
    {
      fixed: `#!/usr/bin/env node\n/* oxlint-disable no-void -- a; b */\nvoid 0;\nvoid 1;`,
      name: "shebangKeepsFirstLine",
      source: `#!/usr/bin/env node\n// ${NEXT_LINE_DIRECTIVE} no-void -- a\nvoid 0;\n// ${NEXT_LINE_DIRECTIVE} no-void -- b\nvoid 1;`,
      violations: 1,
    },
    // A combined directive keeps the rule it names that did not repeat, and its reason stays as written
    {
      fixed: `/* oxlint-disable no-void -- a; b */\n// ${NEXT_LINE_DIRECTIVE} no-debugger -- a\nvoid 0;\nvoid 1;`,
      name: "combinedDirectiveKeepsOtherRule",
      source: `// ${NEXT_LINE_DIRECTIVE} no-void, no-debugger -- a\nvoid 0;\n// ${NEXT_LINE_DIRECTIVE} no-void -- b\nvoid 1;`,
      violations: 1,
    },
    // A reason that only points at the reason above it is dropped, since the file-level reason already carries that one
    {
      fixed: `/* oxlint-disable no-void -- a */\nvoid 0;\nvoid 1;`,
      name: "backReferenceReasonDropped",
      source: `// ${NEXT_LINE_DIRECTIVE} no-void -- a\nvoid 0;\n// ${NEXT_LINE_DIRECTIVE} no-void -- As above\nvoid 1;`,
      violations: 1,
    },
    // Nothing is given a reason it did not state. Its two directives state none, so require-directive-reason
    // Reports each as well, and the count takes both
    {
      fixed: `/* oxlint-disable no-void */\nvoid 0;\nvoid 1;`,
      name: "occurrencesWithoutReason",
      source: `// ${NEXT_LINE_DIRECTIVE} no-void\nvoid 0;\n// ${NEXT_LINE_DIRECTIVE} no-void\nvoid 1;`,
      violations: 3,
    },
    {
      name: "differentRulesNotRepeated",
      source: `// ${NEXT_LINE_DIRECTIVE} no-void -- a\nvoid 0;\n// ${NEXT_LINE_DIRECTIVE} no-debugger -- b\ndebugger;`,
      violations: 0,
    },
    { name: "singleOccurrenceNotReported", source: `// ${NEXT_LINE_DIRECTIVE} no-void -- a\nvoid 0;`, violations: 0 },
    // A bare directive names no rule, so it is not one to collapse. Its reason is only there so
    // The directive-reason check passes it
    {
      name: "bareOccurrencesNotReported",
      source: `// ${NEXT_LINE_DIRECTIVE} -- a\nvoid 0;\n// ${NEXT_LINE_DIRECTIVE} -- b\nvoid 1;`,
      violations: 0,
    },
    { name: "lineAtWidthNotReported", source: `// ${AT_WIDTH}\nexport const a = 0;`, violations: 0 },
    { name: "lineOverWidthReported", source: `// ${OVER_WIDTH}\nexport const a = 0;`, violations: 1 },
    { name: "blockLineOverWidthReported", source: `/*\n * ${OVER_WIDTH}\n */\nexport const a = 0;`, violations: 1 },
    // Each over-width line of one block comment is its own report
    { name: "eachBlockLineReported", source: `/* ${OVER_WIDTH}\n${OVER_WIDTH} */\nexport const a = 0;`, violations: 2 },
    // A comment that shares its line with code is that line's, and the formatter's to settle. It is a block comment,
    // Since a trailing `//` is no-trailing-comment's to report
    { name: "trailingCommentNotReported", source: `export const a = 0; /* ${OVER_WIDTH} */`, violations: 0 },
    { name: "stringNotReported", source: `export const a = "// ${OVER_WIDTH}";`, violations: 0 },
    {
      fixed: "export const a = 0;\n// A\nexport const b = 0;",
      name: "gapBeforeModuleComment",
      source: "export const a = 0;\n\n// A\nexport const b = 0;",
      violations: 1,
    },
    {
      fixed: "export const a = {\n  b: 0,\n  // A\n  c: 0,\n};",
      name: "gapBeforeMemberComment",
      source: "export const a = {\n  b: 0,\n\n  // A\n  c: 0,\n};",
      violations: 1,
    },
    { name: "attachedComment", source: "export const a = 0;\n// A\nexport const b = 0;", violations: 0 },
    { name: "gapUnderImports", source: 'import { a } from "a";\n\n// A\nexport const b = a;', violations: 0 },
    { name: "gapUnderBlockDirective", source: "/* oxlint-disable no-void -- a */\n\n// A\nvoid 0;", violations: 0 },
    // A block next-line directive governs the line under it, so it allows no gap, as the `//` form does not
    {
      name: "gapUnderBlockNextLineDirective",
      source: "/* oxlint-disable-next-line no-void -- a */\n\n// A\nvoid 0;",
      violations: 1,
    },
    // Only a file-level directive's gap is allowed, not any block comment's
    {
      fixed: "/** A */\n// B\nexport const a = 0;",
      name: "gapUnderDocComment",
      source: "/** A */\n\n// B\nexport const a = 0;",
      violations: 1,
    },
    // The vitest padding rules own the blank lines of any file that imports vitest
    {
      name: "gapInVitestFile",
      source: 'import { test } from "vitest";\n\nexport const a = 0;\n\n// A\ntest("a", () => {});',
      violations: 0,
    },
    { name: "firstLineComment", source: "// A\nexport const a = 0;", violations: 0 },
    // The vue skill sets a lifecycle hook or a watcher off from the setup above it
    {
      name: "gapBeforeWatcher",
      source:
        "export const a = 0;\n\n// A\nwatch(a, () => {});\ndeclare const watch: (a: number, b: () => void) => void;",
      violations: 0,
    },
    { name: "gapBeforeEffectWatcher", source: "export const a = 0;\n\n// A\nwatchEffect(() => {});", violations: 0 },
    { name: "gapBeforeLifecycleHook", source: "export const a = 0;\n\n// A\nonMounted(() => {});", violations: 0 },
    // A watcher is `watch` or a `watch…Effect`, not any name beginning `watch`, so a blank under a comment is reported
    { name: "gapBeforeWatchNamedStatement", source: "export const a = 0;\n\n// A\nwatchers.push(a);", violations: 1 },
    // A comment over a blank line describes nothing, so it is reported and left for a reader to place
    { name: "gapAfterComment", source: "// A\n\nexport const a = 0;", violations: 1 },
    { name: "gapAfterPragma", source: "// @unocss-include\n\nexport const a = 0;", violations: 0 },
    { name: "gapAfterReference", source: '/// <reference types="a" />\n\nexport const a = 0;', violations: 0 },
    // A next-line directive over a blank line governs nothing
    { name: "gapAfterNextLineDirective", source: "// @ts-expect-error A\n\nexport const a = 0;", violations: 1 },
    // Two runs apart are one gap, reported once as the line after the first run
    { name: "gapBetweenRuns", source: "export const a = 0;\n// A\n\n// B\nexport const b = 0;", violations: 1 },
  ];
  setupPluginSuite({
    fixtures: FIXTURES,
    plugin: "comments",
    rules: [
      CAPITALISED_IDENTIFIER_RULE,
      DIRECTIVE_REASON_RULE,
      TRAILING_RULE,
      REPEATED_DIRECTIVE_RULE,
      OVER_WIDTH_RULE,
      PADDED_RULE,
    ],
  });
});

describe("commentsDirectiveKind", () => {
  const NEXT_LINE_DIRECTIVE = "oxlint-disable-next-line";
  const DIRECTIVE_KIND_RULE = "comments/require-directive-kind";
  const KIND_FIXTURES = [
    // A kind opens the reason, then a colon and the reason itself
    {
      name: "opensWithRuntime",
      source: `// ${NEXT_LINE_DIRECTIVE} no-void -- runtime: the Worker runtime has no sync fs\nvoid 0;`,
      violations: 0,
    },
    {
      name: "opensWithUpstreamIssue",
      source: `// ${NEXT_LINE_DIRECTIVE} no-void -- upstream: the parser drops the slot, https://github.com/vuejs/core/issues/11371\nvoid 0;`,
      violations: 0,
    },
    {
      name: "opensWithException",
      source: `// ${NEXT_LINE_DIRECTIVE} no-void -- exception: the ban's named form, the one this site takes\nvoid 0;`,
      violations: 0,
    },
    {
      name: "opensWithLimit",
      source: `// ${NEXT_LINE_DIRECTIVE} no-void -- limit: the compiler cannot express the overload\nvoid 0;`,
      violations: 0,
    },
    {
      name: "opensWithoutKind",
      source: `// ${NEXT_LINE_DIRECTIVE} no-void -- there are only a few\nvoid 0;`,
      violations: 1,
    },
    // A reason that says the rule is wrong has no kind to open on, so it is the shape this rule exists to report
    {
      name: "ruleIsWrong",
      source: `// ${NEXT_LINE_DIRECTIVE} no-void -- the rule is wrong here\nvoid 0;`,
      violations: 1,
    },
    {
      name: "kindNotLowercase",
      source: `// ${NEXT_LINE_DIRECTIVE} no-void -- Runtime: the Worker runtime\nvoid 0;`,
      violations: 1,
    },
    {
      name: "kindNotLeading",
      source: `// ${NEXT_LINE_DIRECTIVE} no-void -- the Worker runtime: no sync fs\nvoid 0;`,
      violations: 1,
    },
    {
      name: "kindWithoutColon",
      source: `// ${NEXT_LINE_DIRECTIVE} no-void -- runtime the Worker runtime\nvoid 0;`,
      violations: 1,
    },
    { name: "kindWithoutText", source: `// ${NEXT_LINE_DIRECTIVE} no-void -- runtime:\nvoid 0;`, violations: 1 },
    // A reason wrapped after its kind still opens on it, since the line break is layout and not the reason's text
    {
      name: "kindWrapsAcrossLine",
      source: `/* ${NEXT_LINE_DIRECTIVE} no-void -- runtime:\n the Worker runtime has no sync fs */\nvoid 0;`,
      violations: 0,
    },
    {
      name: "upstreamWithoutIssue",
      source: `// ${NEXT_LINE_DIRECTIVE} no-void -- upstream: the parser drops the slot\nvoid 0;`,
      violations: 1,
    },
    // A tracker reference is an issue or a pull request on GitHub, not any link
    {
      name: "upstreamWithOtherUrl",
      source: `// ${NEXT_LINE_DIRECTIVE} no-void -- upstream: the parser drops the slot, https://example.com/notes\nvoid 0;`,
      violations: 1,
    },
    {
      name: "upstreamWithPull",
      source: `// ${NEXT_LINE_DIRECTIVE} no-void -- upstream: fixed in https://github.com/vuejs/core/pull/10977\nvoid 0;`,
      violations: 0,
    },
    {
      name: "upstreamWithShorthand",
      source: `// ${NEXT_LINE_DIRECTIVE} no-void -- upstream: the parser drops the slot, vuejs/core#11371\nvoid 0;`,
      violations: 0,
    },
    // A loop directive's reason opens with a shape the sequential-loops page names, and no kind is asked of it
    {
      name: "loopOpensWithShape",
      source: `// oxlint-disable-next-line sequential-loops/no-await-in-loop -- Retry: the next attempt exists because this one failed\nvoid 0;`,
      violations: 0,
    },
    {
      name: "loopWithoutShape",
      source: `// oxlint-disable-next-line sequential-loops/no-await-in-loop -- there are only a few\nvoid 0;`,
      violations: 1,
    },
    // A kind does not stand in for a loop's shape, since the loop rule's named shapes are its only exception
    {
      name: "loopWithKind",
      source: `// oxlint-disable-next-line sequential-loops/no-await-in-loop -- runtime: the host forces the sequence\nvoid 0;`,
      violations: 1,
    },
    // A directive with no reason is require-directive-reason's report, not this rule's
    { name: "noReasonNotReported", source: `// ${NEXT_LINE_DIRECTIVE} no-void\nvoid 0;`, violations: 0 },
    {
      name: "fileDirectiveOpensWithKind",
      source: `/* oxlint-disable no-void -- limit: the compiler cannot express it */\nexport const a = 0;`,
      violations: 0,
    },
  ];
  const kindViolationsOf = setupPluginSuite({
    fixtures: KIND_FIXTURES,
    plugin: "comments",
    rules: [DIRECTIVE_KIND_RULE],
  });

  test("a reason that opens with a kind", () => {
    expect.hasAssertions();

    expect(
      ["opensWithRuntime", "opensWithUpstreamIssue", "opensWithException", "opensWithLimit"].map((name) =>
        kindViolationsOf(name),
      ),
    ).toStrictEqual([0, 0, 0, 0]);
  });

  test("a reason that opens with no kind", () => {
    expect.hasAssertions();

    expect(kindViolationsOf("opensWithoutKind")).toBe(1);
  });

  test("a loop reason that opens with a shape", () => {
    expect.hasAssertions();

    expect(kindViolationsOf("loopOpensWithShape")).toBe(0);
  });

  test("an upstream reason without its issue", () => {
    expect.hasAssertions();

    expect(kindViolationsOf("upstreamWithoutIssue")).toBe(1);
  });
});
