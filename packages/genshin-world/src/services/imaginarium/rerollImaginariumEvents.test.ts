import { rerollImaginariumEvents } from "#src/services/imaginarium/rerollImaginariumEvents";
import { describe, expect, test } from "vitest";

describe(rerollImaginariumEvents, () => {
  test("an act's events are rerolled", () => {
    expect.hasAssertions();

    expect(rerollImaginariumEvents(["a"], 1, () => ["b"])).toStrictEqual({ events: ["b"], rerolls: 0 });
  });

  test("a reroll is refused with no rerolls left", () => {
    expect.hasAssertions();

    expect(rerollImaginariumEvents(["a"], 0, () => ["b"])).toStrictEqual({ events: ["a"], rerolls: 0 });
  });
});
