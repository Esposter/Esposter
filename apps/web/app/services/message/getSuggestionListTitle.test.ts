import { SuggestionTrigger } from "#src/models/shared/SuggestionTrigger";
import { getSuggestionListTitle } from "#src/services/message/getSuggestionListTitle";
import { describe, expect, test } from "vitest";

describe(getSuggestionListTitle, () => {
  test("returns the bare title without a query", () => {
    expect.hasAssertions();

    expect(getSuggestionListTitle("a", SuggestionTrigger.Emoji, "")).toBe("a");
  });

  test("appends the triggered query when there is one", () => {
    expect.hasAssertions();

    expect(getSuggestionListTitle("b", SuggestionTrigger.Mention, "a")).toBe("b MATCHING @a");
  });
});
