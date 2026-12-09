import { mergeStylesheets } from "#src/services/mergeStylesheets";
import { describe, expect, test } from "vitest";

describe(mergeStylesheets, () => {
  const board = { id: "a", source: "a{}\n" };
  const card = { id: "b", source: "b{}\n" };
  const menu = { id: "c", source: "c{}\n" };

  test("gives the same bytes whichever order the stylesheets arrive in", () => {
    expect.hasAssertions();

    expect(mergeStylesheets([card, menu, board])).toBe(mergeStylesheets([board, menu, card]));
  });

  test("joins the stylesheets in module-id order", () => {
    expect.hasAssertions();

    expect(mergeStylesheets([menu, card, board])).toBe("a{}\nb{}\nc{}\n");
  });
});
