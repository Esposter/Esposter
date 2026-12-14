import { deepVisitStrings } from "#shared/util/object/deepVisitStrings";
import { describe, expect, test } from "vitest";

describe(deepVisitStrings, () => {
  test.each([
    {
      expected: ["a", "b", "c"],
      input: { a: "a", b: ["b", { c: "c" }], d: 1, e: null, f: undefined, g: new Date(0) },
      name: "every string leaf across nested arrays and objects",
    },
    { expected: ["a"], input: "a", name: "a bare string value" },
  ])("should visit $name", ({ expected, input }) => {
    expect.hasAssertions();

    const visited: string[] = [];
    deepVisitStrings(input, (value) => {
      visited.push(value);
    });

    expect(visited).toStrictEqual(expected);
  });
});
