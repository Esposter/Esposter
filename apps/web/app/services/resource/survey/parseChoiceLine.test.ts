import { parseChoiceLine } from "#src/services/resource/survey/parseChoiceLine";
import { describe, expect, test } from "vitest";

describe("parseChoiceLine", () => {
  test("a line without a bar is its value, with no text", () => {
    expect.hasAssertions();
    expect(parseChoiceLine(" a ")).toStrictEqual({ text: "", value: "a" });
  });

  test("a line with a bar is its value and the text after the bar", () => {
    expect.hasAssertions();
    expect(parseChoiceLine("a | b")).toStrictEqual({ text: "b", value: "a" });
  });
});
