import { parseChoiceLines } from "#src/services/resource/survey/parseChoiceLines";
import { describe, expect, test } from "vitest";

describe("parseChoiceLines", () => {
  test("blank text makes no choices", () => {
    expect.hasAssertions();
    expect(parseChoiceLines(" \n\r\n ")).toStrictEqual([]);
  });

  test("each line is a choice, and the blank lines between them are dropped", () => {
    expect.hasAssertions();
    expect(parseChoiceLines("a\r\n\n b | c\n")).toStrictEqual([
      { text: "", value: "a" },
      { text: "c", value: "b" },
    ]);
  });
});
