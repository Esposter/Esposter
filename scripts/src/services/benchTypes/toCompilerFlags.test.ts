import { EMPTY_TYPE_ROOTS_DIRECTORY } from "#src/services/benchTypes/constants";
import { toCompilerFlags } from "#src/services/benchTypes/toCompilerFlags";
import { describe, expect, test } from "vitest";

describe(toCompilerFlags, () => {
  test("a true switch, a list and a value become flags; a false switch and an option the count leaves out do not", () => {
    expect.hasAssertions();

    expect(
      toCompilerFlags({
        composite: true,
        customConditions: ["a"],
        incremental: true,
        lib: ["b", "c"],
        noEmit: true,
        noUnusedLocals: true,
        strict: false,
        target: "b",
        types: [],
      }),
    ).toStrictEqual([
      "--customConditions",
      "a",
      "--lib",
      "b,c",
      "--noEmit",
      "--target",
      "b",
      "--typeRoots",
      EMPTY_TYPE_ROOTS_DIRECTORY,
    ]);
  });

  test("a named list of types replaces the empty type roots", () => {
    expect.hasAssertions();

    expect(toCompilerFlags({ types: ["d"] })).toStrictEqual(["--types", "d"]);
  });
});
