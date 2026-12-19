/* oxlint-disable no-restricted-imports -- runtime: the repo-root Vize config, which no `#` map can reach */
import { readSweepFilePaths } from "#src/services/sweeps/readSweepFilePaths";
import { TREE_READ_TIMEOUT_MS } from "#src/workspace/constants.test";
import { readRepositoryFile } from "#src/workspace/readRepositoryFile.test";
import { parseSfc } from "@vizejs/native";
import { describe, expect, test } from "vitest";

import { VUE_OPTIONS } from "../../../../vite/vueOptions.ts";

const VALID_TEMPLATE_ROOT = "vue/valid-template-root";

describe("renderlessTemplateScope", () => {
  test("template roots are validated by default", () => {
    expect.hasAssertions();

    expect(VUE_OPTIONS.linter?.rules?.[VALID_TEMPLATE_ROOT]).toBe("error");
  });

  test("only files with empty inline templates are exempt", { timeout: TREE_READ_TIMEOUT_MS }, () => {
    expect.hasAssertions();

    const exemptions = VUE_OPTIONS.entries?.filter(({ linter }) => linter?.rules?.[VALID_TEMPLATE_ROOT] === "off");
    const emptyTemplates = readSweepFilePaths("*.vue").filter((path) => {
      const { template } = parseSfc(readRepositoryFile(path), { includeAttrs: true });
      return (
        template !== null &&
        !template.attrs?.some(({ name }) => name === "src") &&
        template.content.replaceAll(/<!--[\s\S]*?-->/gu, "").trim() === ""
      );
    });

    expect(exemptions?.map(({ files }) => files?.toSorted())).toStrictEqual([emptyTemplates.toSorted()]);
  });
});
