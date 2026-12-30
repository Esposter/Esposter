import type { WorldPlacement } from "#src/models/genshinAssets/world/WorldPlacement";

import { CAPITAL_VIEW_METRES } from "#src/services/genshinAssets/world/constants";
import { selectCapitalPlacements } from "#src/services/genshinAssets/world/selectCapitalPlacements";
import { describe, expect, test } from "vitest";

const createPlacement = (prefabId: number, x: number, z: number): WorldPlacement => ({
  instanceId: 0,
  pathHash: "",
  position: [x, 0, z],
  prefabId,
  radius: 0,
  rotation: [0, 0, 0],
  scale: [1, 1, 1],
});

describe(selectCapitalPlacements, () => {
  const CAPITAL_PLACE = { x: 0, z: 0 };
  const ARCHITECTURE_PREFAB_ID = 1;
  const DECORATION_PREFAB_ID = 2;
  const PREFAB_NAMES = new Map([
    [ARCHITECTURE_PREFAB_ID, "Area_MdBuild_Window57_Vo"],
    [DECORATION_PREFAB_ID, "Area_MdProps_Flower03_Vo"],
  ]);

  test("keeps whatever stands inside an area's outline, however far from the place", () => {
    expect.hasAssertions();

    const outline = [
      { x: 5000, z: 0 },
      { x: 5010, z: 0 },
      { x: 5010, z: 10 },
      { x: 5000, z: 10 },
    ];
    const decorationInOutline = createPlacement(DECORATION_PREFAB_ID, 5005, 5);
    const decorationPastOutline = createPlacement(DECORATION_PREFAB_ID, 5020, 5);

    expect(
      selectCapitalPlacements([decorationInOutline, decorationPastOutline], PREFAB_NAMES, {
        outlines: [outline],
        place: CAPITAL_PLACE,
        viewMetres: CAPITAL_VIEW_METRES,
      }),
    ).toStrictEqual([decorationInOutline]);
  });

  test("keeps architecture in the radius past the view, and leaves out decoration there and far placements", () => {
    expect.hasAssertions();

    const architectureInRadius = createPlacement(ARCHITECTURE_PREFAB_ID, 550, 0);
    const architecturePastRadius = createPlacement(ARCHITECTURE_PREFAB_ID, 700, 0);
    const decorationInRadius = createPlacement(DECORATION_PREFAB_ID, 550, 0);
    const architectureInView = createPlacement(ARCHITECTURE_PREFAB_ID, 100, 100);
    const decorationInView = createPlacement(DECORATION_PREFAB_ID, 100, 100);

    expect(
      selectCapitalPlacements(
        [architectureInRadius, architecturePastRadius, decorationInRadius, architectureInView, decorationInView],
        PREFAB_NAMES,
        { outlines: [], place: CAPITAL_PLACE, viewMetres: CAPITAL_VIEW_METRES },
      ),
    ).toStrictEqual([architectureInRadius, architectureInView, decorationInView]);
  });
});
