import HudMinimap from "#src/components/Hud/Minimap/Index.vue";
import { props as hudProps } from "#src/components/Hud/Screen/Index.fixture";
import { projectMapPoint } from "#src/services/map/projectMapPoint";
import { createStatue } from "#src/services/shared/createStatue.test";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";

describe("hudMinimap", () => {
  test("the minimap and the map agree which way is north", async () => {
    expect.hasAssertions();

    // Nearer the character than the minimap's rim, and above it on the map
    const landmark = createStatue("", 50);
    const { catalogue, gameDataBaseUrl, gameText, interfaceRects } = hudProps;
    await render(HudMinimap, {
      props: {
        camera: { facing: 0, x: 0, yaw: 0, z: 0 },
        catalogue,
        gameDataBaseUrl,
        gameText,
        interfaceRects,
        landmarks: [landmark],
        lockedLandmarks: [],
        mapPins: [],
        nearOculusPlaces: [],
        parent: { anchorMax: [0, 1], anchorMin: [0, 1], pivot: [0, 1], position: [0, 0], size: [200, 200] },
      },
    });
    const minimap = document.querySelector(".minimap")?.getBoundingClientRect();
    const mark = takeOne([...document.querySelectorAll(".mark")], 0).getBoundingClientRect();
    const offset = projectMapPoint(landmark.position, { x: 0, z: 0 });

    expect(Math.sign(mark.y + mark.height / 2 - (minimap?.y ?? 0) - (minimap?.height ?? 0) / 2)).toBe(
      Math.sign(offset.y),
    );
  });
});
