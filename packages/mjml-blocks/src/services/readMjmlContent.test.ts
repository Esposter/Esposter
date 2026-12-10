import { MjmlContentKind } from "#src/models/MjmlContentKind";
import { parseTestLabel, TEST_RICH_TEXT } from "#src/services/constants.test";
import { readMjmlContent } from "#src/services/readMjmlContent";
import { describe, expect, test } from "vitest";

const readLabel = (content: string): unknown =>
  readMjmlContent(parseTestLabel(content), MjmlContentKind.Label, TEST_RICH_TEXT);

describe(readMjmlContent, () => {
  test("reads a label holding an element as its html", () => {
    expect.hasAssertions();

    expect(readLabel("a <b>a</b>")).toStrictEqual({ html: "a <b>a</b>" });
  });

  test("reads a label with no closed tag as its text", () => {
    expect.hasAssertions();

    expect(readLabel("a <a")).toBe("a <a");
  });

  test("reads a long run of unclosed tags as its text", () => {
    expect.hasAssertions();

    expect(readLabel("<a".repeat(30_000))).toBe("<a".repeat(30_000));
  });
});
