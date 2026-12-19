import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { readSweepFilePaths } from "#src/services/sweeps/readSweepFilePaths";
import { TREE_READ_TIMEOUT_MS } from "#src/workspace/constants.test";
import { readRepositoryFile } from "#src/workspace/readRepositoryFile.test";
import { parseSfc } from "@vizejs/native";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, test } from "vitest";

// Load the root configuration at runtime, outside the scripts TypeScript project.
const { VUE_OPTIONS: vueOptions } = (await import(pathToFileURL(join(REPOSITORY_ROOT, "vite/vueOptions.ts")).href)) as {
  VUE_OPTIONS: {
    entries?: { files?: string[]; linter?: { rules?: Record<string, unknown> } }[];
    linter?: { rules?: Record<string, unknown> };
  };
};

const checkIsEmptyTemplate = (content: string): boolean => /^\s*(?:<!--(?:(?!-->).)*-->\s*)*$/su.test(content);

describe("renderlessTemplateScope", () => {
  const VALID_TEMPLATE_ROOT = "vue/valid-template-root";

  test("template roots are validated by default", () => {
    expect.hasAssertions();

    expect(vueOptions.linter?.rules?.[VALID_TEMPLATE_ROOT]).toBe("error");
  });

  test("only whitespace and complete comments make a template empty", () => {
    expect.hasAssertions();

    expect(checkIsEmptyTemplate("\n<!-- first -->\n<!-- second -->")).toBe(true);
    expect(checkIsEmptyTemplate("<!-- first -->text<!-- second -->")).toBe(false);
  });

  test("only files with empty inline templates are exempt", { timeout: TREE_READ_TIMEOUT_MS }, () => {
    expect.hasAssertions();

    const exemptions = vueOptions.entries?.filter(({ linter }) => linter?.rules?.[VALID_TEMPLATE_ROOT] === "off");
    const emptyTemplates = readSweepFilePaths("*.vue").filter((path) => {
      const { template } = parseSfc(readRepositoryFile(path), { includeAttrs: true });
      return (
        template !== null &&
        !template.attrs?.some(({ name }) => name === "src") &&
        checkIsEmptyTemplate(template.content)
      );
    });

    expect(exemptions?.map(({ files }) => files?.toSorted())).toStrictEqual([emptyTemplates.toSorted()]);
  });
});
