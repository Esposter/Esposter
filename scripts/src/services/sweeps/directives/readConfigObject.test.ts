import { readConfigObject } from "#src/services/sweeps/directives/readConfigObject";
import { parseSync } from "oxc-parser";
import { describe, expect, test } from "vitest";

// The object a source's default export reads as, the export being read the way a configuration's is
const readDefaultExport = (text: string) => {
  const { program } = parseSync("oxlint.config.ts", text);
  const statement = program.body.find((node) => node.type === "ExportDefaultDeclaration");
  if (statement?.type !== "ExportDefaultDeclaration") throw new Error("no default export");
  return readConfigObject(program, statement.declaration);
};

describe(readConfigObject, () => {
  test("a variable chain that ends in an object reads as that object", () => {
    expect.hasAssertions();

    expect(readDefaultExport("const config = { rules: {} }; const base = config; export default base;")?.type).toBe(
      "ObjectExpression",
    );
  });

  test("a chain of variables naming each other reads as no object rather than recursing", () => {
    expect.hasAssertions();

    expect(readDefaultExport("const a = b; const b = a; export default a;")).toBeUndefined();
  });
});
