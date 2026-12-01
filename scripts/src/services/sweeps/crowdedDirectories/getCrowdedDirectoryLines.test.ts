import { getCrowdedDirectoryLines } from "#src/services/sweeps/crowdedDirectories/getCrowdedDirectoryLines";
import { describe, expect, test } from "vitest";

const createComponentPaths = (directory: string, count: number): string[] =>
  Array.from({ length: count }, (_component, index) => `${directory}/Component${index}.vue`);

describe(getCrowdedDirectoryLines, () => {
  test("reports a directory holding ten components, with its count", () => {
    expect.hasAssertions();

    expect(getCrowdedDirectoryLines(createComponentPaths("apps/web/app/components/Dir", 10))).toStrictEqual([
      "  10 apps/web/app/components/Dir",
    ]);
  });

  test("reports nothing for nine components, one short", () => {
    expect.hasAssertions();

    expect(getCrowdedDirectoryLines(createComponentPaths("apps/web/app/components/Dir", 9))).toStrictEqual([]);
  });

  // A component counts for its own directory, so the nested ones do not add to the directory holding them
  test("counts a file in its own directory and not its parent", () => {
    expect.hasAssertions();

    expect(
      getCrowdedDirectoryLines([
        ...createComponentPaths("apps/web/app/components/Dir", 9),
        ...createComponentPaths("apps/web/app/components/Dir/Nested", 9),
      ]),
    ).toStrictEqual([]);
  });
});
