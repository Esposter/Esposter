import { selectChangedFiles } from "#src/services/fleet/data/selectChangedFiles";
import { describe, expect, test } from "vitest";

describe(selectChangedFiles, () => {
  const SAME = { name: "a.png", sha256: "a", size: 2 };

  test("selects new files and files whose content differs", () => {
    expect.hasAssertions();

    const missing = { ...SAME, name: "b.png" };
    const changed = { ...SAME, name: "c.png" };
    const target = [SAME, { ...changed, sha256: "b" }];

    expect(selectChangedFiles([SAME, missing, changed], target)).toStrictEqual([missing, changed]);
  });

  test("leaves out files only the target has", () => {
    expect.hasAssertions();

    expect(selectChangedFiles([], [SAME])).toStrictEqual([]);
  });
});
