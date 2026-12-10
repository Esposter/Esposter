import type { DumpedGameObject } from "#src/models/genshinAssets/shared/DumpedGameObject";
import type { DumpedRectTransform } from "#src/models/genshinAssets/shared/DumpedRectTransform";
import type { UiRectTransformRead } from "#src/models/genshinAssets/ui/UiRectTransformRead";

import { ScreenMatchMode } from "#src/models/genshinAssets/ui/ScreenMatchMode";
import { UiScaleMode } from "#src/models/genshinAssets/ui/UiScaleMode";
import { composeUiEntries } from "#src/services/genshinAssets/ui/composeUiEntries";
import { describe, expect, test } from "vitest";

const createGameObject = (
  name: string,
  transformId: string,
  gameObjectId: string,
  components: string[] = [],
): DumpedGameObject => ({
  m_Components: [
    { m_PathID: transformId, Name: "" },
    ...components.map((componentName) => ({ m_PathID: `${gameObjectId}-${componentName}`, Name: componentName })),
  ],
  m_Name: name,
  m_Transform: { m_GameObject: { m_PathID: gameObjectId } },
});

describe(composeUiEntries, () => {
  const BLOCK = "00/04949489.blk";
  const CONTAINER = "-1001859426";
  const layout: DumpedRectTransform = {
    anchoredPosition: [0, 0],
    anchorMax: [1, 1],
    anchorMin: [0, 0],
    pivot: [0.5, 0.5],
    sizeDelta: [0, 0],
  };
  const createRectTransform = (
    name: string,
    gameObjectId: string,
    fatherId: string,
    childIds: string[] = [],
  ): UiRectTransformRead => ({ childIds, container: CONTAINER, fatherId, gameObjectId, layout, name, scale: [1, 1] });

  test("keeps two same-named objects of one container apart by their GameObjects, and walks their path up the father links", () => {
    expect.hasAssertions();

    const entries = composeUiEntries(
      BLOCK,
      [
        createRectTransform("a", "a", "", ["c", "d"]),
        createRectTransform("b", "e", "b"),
        createRectTransform("b (1)", "g", "b"),
      ],
      [
        createGameObject("a", "b", "a", ["CanvasScaler"]),
        createGameObject("b", "f", "e", ["Button"]),
        createGameObject("b (1)", "h", "g"),
      ],
      new Map([
        [
          "a",
          {
            matchWidthOrHeight: 0.5,
            referenceResolution: [1920, 1080],
            screenMatchMode: ScreenMatchMode.MatchWidthOrHeight,
            uiScaleMode: UiScaleMode.ScaleWithScreenSize,
          },
        ],
      ]),
    );

    expect(entries.map(({ name, path, pathId, transformId }) => ({ name, path, pathId, transformId }))).toStrictEqual([
      { name: "a", path: [], pathId: "a", transformId: "b" },
      { name: "b", path: ["a"], pathId: "e", transformId: "f" },
      { name: "b (1)", path: ["a"], pathId: "g", transformId: "h" },
    ]);
    expect(entries[0]?.canvas).toStrictEqual({
      matchWidthOrHeight: 0.5,
      referenceResolution: [1920, 1080],
      screenMatchMode: ScreenMatchMode.MatchWidthOrHeight,
      uiScaleMode: UiScaleMode.ScaleWithScreenSize,
    });
    expect(entries[1]?.components).toStrictEqual(["Button"]);
  });

  test("refuses a GameObject its container names twice rather than keeping one of them", () => {
    expect.hasAssertions();

    expect(() =>
      composeUiEntries(
        BLOCK,
        [createRectTransform("b", "e", ""), createRectTransform("b", "e", "")],
        [createGameObject("b", "f", "e")],
        new Map(),
      ),
    ).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Create, name: 00/04949489.blk/-1001859426/e, two RectTransforms of one container name one GameObject]`,
    );
  });

  test("keeps a RectTransform whose GameObject dump is lost, with no transform, components or children to link", () => {
    expect.hasAssertions();

    const [entry] = composeUiEntries(BLOCK, [createRectTransform("c", "i", "b")], [], new Map());

    expect(entry).toStrictEqual({
      block: BLOCK,
      childIds: [],
      components: [],
      container: CONTAINER,
      fatherId: "b",
      name: "c",
      path: [],
      pathId: "i",
      rect: layout,
      scale: [1, 1],
      transformId: "",
    });
  });
});
