import { CLUSTER_BYTE_CAP, CLUSTER_FILE_CAP } from "#src/services/sweeps/ledgerCoverage/constants";
import { getFileClusters } from "#src/services/sweeps/ledgerCoverage/getFileClusters";
import { describe, expect, test } from "vitest";

const getFiles = (directory: string, count: number) =>
  Array.from({ length: count }, (_file, index) => `${directory}/${index}.ts`);

describe(getFileClusters, () => {
  test("a folder that fits the cap stays in one cluster", () => {
    expect.hasAssertions();
    expect(getFileClusters(getFiles("a", CLUSTER_FILE_CAP), () => 0).map(({ files }) => files.length)).toStrictEqual([
      CLUSTER_FILE_CAP,
    ]);
  });

  test("a cluster closes at the file cap, and at a folder boundary once it holds half of it", () => {
    expect.hasAssertions();

    const half = CLUSTER_FILE_CAP / 2;

    expect(
      getFileClusters(
        [...getFiles("a", CLUSTER_FILE_CAP + 1), ...getFiles("b", half), ...getFiles("c", 1)],
        () => 0,
      ).map(({ files }) => files.length),
    ).toStrictEqual([CLUSTER_FILE_CAP, half + 1, 1]);
  });

  test("a file past the byte cap reads alone", () => {
    expect.hasAssertions();
    expect(
      getFileClusters(["a/0.ts", "a/1.ts", "a/2.ts"], (file) => (file === "a/1.ts" ? CLUSTER_BYTE_CAP + 1 : 1)).map(
        ({ unit }) => unit,
      ),
    ).toStrictEqual(["`a/0.ts`", "`a/1.ts`", "`a/2.ts`"]);
  });
});
