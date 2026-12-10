import { getConsumerPackagePaths } from "#src/services/sweeps/sharedExportConsumers/getConsumerPackagePaths";
import { getPackageIdentifiersMap } from "#src/services/sweeps/sharedExportConsumers/getPackageIdentifiersMap";
import { describe, expect, test } from "vitest";

describe(getConsumerPackagePaths, () => {
  const name = "takeOne";

  // The caller hands over a corpus the defining package is already out of, so nothing here has to exclude it
  test("names the package of every file referencing the export", () => {
    expect.hasAssertions();

    expect(
      getConsumerPackagePaths(
        name,
        getPackageIdentifiersMap([
          ["apps/a/a.ts", `${name}(a)`],
          ["packages/a/a.ts", `${name}(a)`],
        ]),
      ),
    ).toStrictEqual(["apps/a", "packages/a"]);
  });

  test("counts a package once however many of its files reference the export", () => {
    expect.hasAssertions();

    expect(
      getConsumerPackagePaths(
        name,
        getPackageIdentifiersMap([
          ["apps/a/a.ts", `${name}(a)`],
          ["apps/a/b.ts", `${name}(a)`],
        ]),
      ),
    ).toStrictEqual(["apps/a"]);
  });

  // The whole reason this scan exists: a scan that reports nothing reads exactly like a tree with no dead code
  test("reports nothing when the export is named nowhere", () => {
    expect.hasAssertions();

    expect(getConsumerPackagePaths(name, getPackageIdentifiersMap([["apps/a/a.ts", "b(a)"]]))).toStrictEqual([]);
  });

  test("does not count a longer name that merely contains this one", () => {
    expect.hasAssertions();

    expect(getConsumerPackagePaths(name, getPackageIdentifiersMap([["apps/a/a.ts", `${name}Async(a)`]]))).toStrictEqual(
      [],
    );
  });

  test("matches a name carrying a $, which is not a word character", () => {
    expect.hasAssertions();

    expect(
      getConsumerPackagePaths("$trpc", getPackageIdentifiersMap([["apps/a/a.ts", "$trpc.a.query()"]])),
    ).toStrictEqual(["apps/a"]);
  });
});
