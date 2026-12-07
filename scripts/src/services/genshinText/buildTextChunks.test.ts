import { buildTextChunks } from "#src/services/genshinText/buildTextChunks";
import { readTextMap } from "#src/services/genshinText/readTextMap";
import { GameLanguage } from "genshin-text";
import { GameDataset } from "genshin-world/definitions";
import { describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/genshinText/readTextMap"));

describe(buildTextChunks, () => {
  test("should keep the colour tags of a colour-tagged text id and strip them from every other", () => {
    expect.hasAssertions();

    vi.mocked(readTextMap).mockReturnValue(
      new Map([
        ["1", "Gain <color=#99FFFFFF>16%</color> DEF"],
        ["2", "Gain <color=#99FFFFFF>16%</color> DEF"],
      ]),
    );
    const { objects } = buildTextChunks(GameDataset.NameText, ["1", "2"], new Set(["1"]));

    expect(objects[`${GameDataset.NameText}/${GameLanguage.English}`]).toStrictEqual({
      1: "Gain <color=#99FFFFFF>16%</color> DEF",
      2: "Gain 16% DEF",
    });
  });
});
