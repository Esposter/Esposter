import { setupFormatterTree } from "#src/services/format/setupFormatterTree.test";
import { walkRewriteRuns } from "#src/services/format/walkRewriteRuns";
import { REPOSITORY_ROOT, VITE_CONFIGURATION_FILE } from "#src/services/shared/constants";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

describe(walkRewriteRuns, () => {
  const getRoot = setupFormatterTree();

  // A component is walked, so each one vize would leave as it is must be skipped rather than yielded
  test("yields a component vize would rewrite, and not one it leaves as it is", () => {
    expect.hasAssertions();

    const formattedPath = "Formatted.vue";
    const unformattedPath = "Unformatted.vue";
    const formattedSource = "<template>\n  <div />\n</template>\n";
    const root = getRoot();
    writeFileSync(join(root, VITE_CONFIGURATION_FILE), "export default {};\n");
    writeFileSync(join(root, formattedPath), formattedSource);
    writeFileSync(join(root, unformattedPath), "<template><div/></template>\n");

    const runs = [...walkRewriteRuns([formattedPath, unformattedPath], root, REPOSITORY_ROOT)];

    expect(runs.flatMap((run) => ("files" in run ? [...run.files] : []))).toStrictEqual([
      { formatted: formattedSource, path: unformattedPath },
    ]);
  });
});
