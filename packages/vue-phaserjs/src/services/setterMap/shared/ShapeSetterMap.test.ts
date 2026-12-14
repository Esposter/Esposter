import { ShapeSetter } from "#src/models/setterMap/shared/ShapeSetter";
import { ShapeSetterMap } from "#src/services/setterMap/shared/ShapeSetterMap";
import { removeTestScene } from "#src/test/fixtures/removeTestScene.test";
import { startTestScene } from "#src/test/fixtures/startTestScene.test";
import { afterEach, describe, expect, test } from "vitest";

describe("shapeSetterMap", () => {
  const sceneKey = "a";
  const alpha = 0.1;

  afterEach(() => {
    removeTestScene(sceneKey);
  });

  test("setting the alpha alone leaves the shape unfilled", () => {
    expect.hasAssertions();

    const scene = startTestScene(sceneKey);
    const circle = scene.add.circle();
    ShapeSetterMap[ShapeSetter.FillAlpha](circle)(alpha);

    expect(circle.fillAlpha).toBe(alpha);
    expect(circle.isFilled).toBe(false);
  });

  test("clearing the fill colour leaves the shape filled as it was", () => {
    expect.hasAssertions();

    const scene = startTestScene(sceneKey);
    const circle = scene.add.circle();
    ShapeSetterMap[ShapeSetter.FillColor](circle)(0);
    ShapeSetterMap[ShapeSetter.FillColor](circle)(undefined);

    expect(circle.isFilled).toBe(true);
  });
});
