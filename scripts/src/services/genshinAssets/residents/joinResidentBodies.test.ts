import { joinResidentBodies } from "#src/services/genshinAssets/residents/joinResidentBodies";
import { describe, expect, test } from "vitest";

describe(joinResidentBodies, () => {
  test("gives each resident the body type its NPC row names, and an empty body type where the row names none", () => {
    expect.hasAssertions();

    expect(joinResidentBodies(["1002", "1005"], new Map([["1002", "AVATAR_GIRL"]]))).toStrictEqual({
      1002: "AVATAR_GIRL",
      1005: "",
    });
  });

  test("gives an empty body type to a name the body set lacks, since it names a character rather than a body", () => {
    expect.hasAssertions();

    expect(joinResidentBodies(["1002"], new Map([["1002", "Barbara"]]))).toStrictEqual({ 1002: "" });
  });
});
