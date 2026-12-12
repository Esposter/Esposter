// @vitest-environment happy-dom
import type { StrokeElement } from "vue-block-editor-headless";

import { mountInHost } from "#shared/test/mountInHost.test";
import ResourceWhiteboardElementStroke from "#src/components/Resource/Whiteboard/Element/Stroke.vue";
import { setupPinia } from "#src/store/setupPinia.test";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";
import { PositionedElementType, StrokeWidth } from "vue-block-editor-headless";

describe("resourceWhiteboardElementStroke", () => {
  setupPinia();

  // A stroke with a quick turn at its middle point, which a polyline would draw as a corner
  const stroke: StrokeElement = {
    color: "",
    id: v7(),
    points: [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 100, y: 100 },
    ],
    strokeWidth: StrokeWidth.Medium,
    type: PositionedElementType.Stroke,
  };

  test("a freehand stroke draws smoothed", () => {
    expect.hasAssertions();

    const component = mountInHost(ResourceWhiteboardElementStroke, { props: { stroke } });

    expect(component.find("path").attributes("d")).toBe("M0 0 Q100 0 100 50 L100 100");
  });
});
