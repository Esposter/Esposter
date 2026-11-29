import { getNonImportLines } from "#src/services/sweeps/duplicateCode/getNonImportLines";
import { describe, expect, test } from "vitest";

describe(getNonImportLines, () => {
  test.each([
    {
      lines: [4],
      name: "reads an import declaration spread over several lines as no code",
      source: `import {\na,\n} from "a";\nb`,
    },
    { lines: [3], name: "reads a blank line as no code", source: `import a from "a";\n\nb` },
    {
      lines: [2],
      name: "closes an import declaration followed by a trailing comment",
      source: `import a from "a"; // a\nb`,
    },
    {
      lines: [2],
      name: "closes an import declaration with import attributes",
      source: `import a from "a.json" with { type: "json" };\nb`,
    },
    {
      lines: [4],
      name: "closes an import declaration whose import attributes span several lines",
      source: `import a from "a.json" with {\n  type: "json",\n};\nb`,
    },
    {
      lines: [4],
      name: "does not close import attributes on a brace in a line comment",
      source: `import a from "a.json" with {\n  type: "json" // }\n};\nb`,
    },
    {
      lines: [3],
      name: "does not close a single-line import declaration's attributes on a brace in a line comment",
      source: `import a from "a.json" with { type: "json" // }\n};\nb`,
    },
    {
      lines: [3],
      name: "keeps import attributes open across a block comment that opens on the brace's line",
      source: `import a from "a.json" with { /* type\n */ type: "json" };\nb`,
    },
    {
      lines: [3],
      name: "does not close import attributes on a brace in a block comment, and closes on the brace after it",
      source: `import a from "a.json" with {\n  type: "json" /* } */ }\nb`,
    },
    {
      lines: [5],
      name: "does not close import attributes on a closing brace line inside a block comment spanning lines",
      source: `import a from "a.json" with {\n  /*\n  };\n  */ type: "json" };\nb`,
    },
    {
      lines: [1, 3],
      name: "reads a block comment opener inside a string literal as code, not as a comment",
      source: `const GLOB = "**/*.ts";\nimport a from "a";\nb`,
    },
    {
      lines: [6],
      name: "does not close an import list on a from clause inside a block comment spanning lines",
      source: `import {\n  /*\n  from "x"\n  */ a,\n} from "a";\nb`,
    },
  ])("$name", ({ lines, source }) => {
    expect.hasAssertions();

    expect(getNonImportLines(source)).toStrictEqual(new Set(lines));
  });
});
