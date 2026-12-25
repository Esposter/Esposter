import { VoiceLanguage } from "#src/models/VoiceLanguage";
import { getWikiFileTitle } from "#src/services/wiki/getWikiFileTitle";
import { describe, expect, test } from "vitest";

describe(getWikiFileTitle, () => {
  const stem = "a";

  test("leaves the English dub unprefixed", () => {
    expect.hasAssertions();

    expect(getWikiFileTitle(stem, VoiceLanguage.English)).toBe("File:VO_a.ogg");
  });

  test("prefixes every other dub", () => {
    expect.hasAssertions();

    expect(getWikiFileTitle(stem, VoiceLanguage.Japanese)).toBe("File:VO_JA_a.ogg");
  });
});
