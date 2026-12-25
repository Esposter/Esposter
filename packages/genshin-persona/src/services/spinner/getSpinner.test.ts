import type { VoiceLine } from "#src/models/VoiceLine";

import { MAX_SPINNER_TIP_COUNT, MAX_SPINNER_TIP_LENGTH } from "#src/services/constants";
import { getSpinner } from "#src/services/spinner/getSpinner";
import { describe, expect, test } from "vitest";

describe(getSpinner, () => {
  const displayName = "a";
  const character = { description: "b", displayName };
  const baseVerbs = ["c"];
  const verbs = ["d"];
  const lines: VoiceLine[] = [{ text: "e", title: "f" }];

  test("puts the base verbs ahead of the character's and their lines under their name", () => {
    expect.hasAssertions();

    expect(getSpinner(baseVerbs, character, verbs, lines)).toStrictEqual({
      label: displayName,
      tips: ["e"],
      verbs: ["c", "d"],
    });
  });

  test("cuts a line to the sentences that fit and drops one none of fits", () => {
    expect.hasAssertions();

    const longLines: VoiceLine[] = [
      { text: `e. ${"b".repeat(MAX_SPINNER_TIP_LENGTH)}`, title: "f" },
      { text: "b".repeat(MAX_SPINNER_TIP_LENGTH + 1), title: "f" },
    ];

    expect(getSpinner(baseVerbs, character, verbs, longLines).tips).toStrictEqual(["e."]);
  });

  test("caps the tips the session holds", () => {
    expect.hasAssertions();

    const manyLines = Array.from({ length: MAX_SPINNER_TIP_COUNT + 1 }, (_value, index) => ({
      text: `${index}`,
      title: "f",
    }));

    expect(getSpinner(baseVerbs, character, verbs, manyLines).tips).toHaveLength(MAX_SPINNER_TIP_COUNT);
  });

  test("shows the description under the name for a character with no lines", () => {
    expect.hasAssertions();

    expect(getSpinner(baseVerbs, character, [], [])).toStrictEqual({ label: displayName, tips: ["b"], verbs: ["c"] });
  });
});
