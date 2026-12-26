import type { LoadingScreens } from "#src/models/loading/LoadingScreens";

import { drawLoadingScreen } from "#src/services/loading/drawLoadingScreen";
import { describe, expect, test } from "vitest";

describe(drawLoadingScreen, () => {
  const emblemLayers = [{ opacity: 1, path: "M0 0" }];
  const loadingScreens: LoadingScreens = {
    areaIdScreenMap: { a: { emblem: "emblem", tipIds: [1, 2] } },
    emblemLayersMap: { emblem: emblemLayers },
    tipIdTipMap: {
      1: { descriptionTextId: "11", titleTextId: "10", weight: 1 },
      2: { descriptionTextId: "21", titleTextId: "20", weight: 3 },
    },
  };
  const tipText = { 10: "first", 11: "first words", 20: "second", 21: "second words" };

  test("a jump's screen draws its area's emblem and one of its tips, by their weights", () => {
    expect.hasAssertions();

    expect(drawLoadingScreen(loadingScreens, tipText, "a", () => 0.2)).toStrictEqual({
      description: "first words",
      emblemLayers,
      title: "first",
    });
    expect(drawLoadingScreen(loadingScreens, tipText, "a", () => 0.3)).toStrictEqual({
      description: "second words",
      emblemLayers,
      title: "second",
    });
  });

  test("an area with no screen of its own draws none", () => {
    expect.hasAssertions();

    expect(drawLoadingScreen(loadingScreens, tipText, "b", () => 0)).toBeUndefined();
  });
});
