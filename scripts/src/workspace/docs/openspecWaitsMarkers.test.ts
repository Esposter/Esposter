import { getWaitsMarkerMismatches } from "#src/services/openspec/getWaitsMarkerMismatches";
import { readOpenChanges } from "#src/services/openspec/readOpenChanges";
import { describe, expect, test } from "vitest";

// A waits marker holds its task until the marker is removed. One the parser does not read holds nothing, and one that
// Names no open change or no task of it holds its task for good. Every open change holds to it (the `openspec` skill,
// `references/change-metadata.md`)
describe("openspecWaitsMarkers", () => {
  test("every waits marker in an open change reads as one and names an open change and a task that change has", () => {
    expect.hasAssertions();

    expect(getWaitsMarkerMismatches(readOpenChanges())).toStrictEqual([]);
  });
});
