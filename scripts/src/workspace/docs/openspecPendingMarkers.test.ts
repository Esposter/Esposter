import { getPendingMarkerMismatches } from "#src/services/openspec/getPendingMarkerMismatches";
import { readOpenChanges } from "#src/services/openspec/readOpenChanges";
import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { readSweepFilePaths } from "#src/services/sweeps/readSweepFilePaths";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, test } from "vitest";

// A page states its present shape, so text that is true only until an open change ships carries a pending marker that
// Names the task which ends it. The marker fails once that task is ticked or its change is gone (the `skill-authoring`
// Skill, "Rules")
describe("openspecPendingMarkers", () => {
  test("every pending marker in a skill or a spec names an open change and a task of it that is not yet ticked", () => {
    expect.hasAssertions();

    const pages = readSweepFilePaths("*.md")
      .filter((path) => path.startsWith(".agents/skills/") || path.startsWith("openspec/specs/"))
      .map((path) => ({ path, text: readFileSync(resolve(REPOSITORY_ROOT, path), "utf8") }));

    expect(getPendingMarkerMismatches(pages, readOpenChanges())).toStrictEqual([]);
  });
});
