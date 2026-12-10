import { formatWholeScreenLines } from "#src/services/genshinParity/shared/formatWholeScreenLines";
import { describe, expect, test } from "vitest";

describe(formatWholeScreenLines, () => {
  test("prints one line an image, its size, file title and URL", () => {
    expect.hasAssertions();

    expect(formatWholeScreenLines("a", [{ height: 1, title: "a", url: "a", width: 2 }])).toStrictEqual(["2x1 a a"]);
  });

  test("prints the article's title as having no whole-screen image when it has none", () => {
    expect.hasAssertions();

    expect(formatWholeScreenLines("a", [])).toStrictEqual(["a: no whole-screen image"]);
  });
});
