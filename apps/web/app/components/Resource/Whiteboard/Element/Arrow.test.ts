// @vitest-environment happy-dom
import type { ArrowElement } from "vue-block-editor-headless";

import { mountInHost } from "#shared/test/mountInHost.test";
import ResourceWhiteboardElementArrow from "#src/components/Resource/Whiteboard/Element/Arrow.vue";
import { WHITEBOARD_TEXT_COLOR } from "#src/services/whiteboard/palette/constants";
import { setupPinia } from "#src/store/setupPinia.test";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";
import {
  ArrowheadKind,
  ArrowPathKind,
  DashPattern,
  PositionedElementType,
  SketchLevel,
  STROKE_GAP_LENGTH,
  StrokeWidth,
  TextSize,
} from "vue-block-editor-headless";

describe("resourceWhiteboardElementArrow", () => {
  setupPinia();

  const arrow: ArrowElement = {
    color: "",
    dashPattern: DashPattern.Solid,
    end: { arrowhead: ArrowheadKind.Triangle, point: { x: 100, y: 0 } },
    id: v7(),
    label: "",
    pathKind: ArrowPathKind.Straight,
    sketchLevel: SketchLevel.Artist,
    start: { point: { x: 0, y: 0 } },
    strokeWidth: StrokeWidth.Medium,
    textSize: TextSize.Small,
    type: PositionedElementType.Arrow,
  };

  test("an arrow draws at the width it holds", () => {
    expect.hasAssertions();

    const component = mountInHost(ResourceWhiteboardElementArrow, {
      props: { arrow: { ...arrow, strokeWidth: StrokeWidth.Bold } },
    });

    expect(component.find("path").attributes("stroke-width")).toBe(`${StrokeWidth.Bold}`);
  });

  test("an arrow route draws dotted when the owner chooses dotted", () => {
    expect.hasAssertions();

    const component = mountInHost(ResourceWhiteboardElementArrow, {
      props: { arrow: { ...arrow, dashPattern: DashPattern.Dotted } },
    });

    expect(component.find("path").attributes("stroke-dasharray")).toBe(`0 ${STROKE_GAP_LENGTH}`);
    expect(component.find("path").attributes("stroke-linecap")).toBe("round");
    // The arrowhead is a filled polygon, which no dash pattern reaches
    expect(component.find("polygon").attributes("stroke-dasharray")).toBeUndefined();
    expect(component.find("polygon").attributes("fill")).toBe(WHITEBOARD_TEXT_COLOR);
  });

  test("an arrow route is drawn straight at the architect level", () => {
    expect.hasAssertions();

    const component = mountInHost(ResourceWhiteboardElementArrow, {
      props: { arrow: { ...arrow, sketchLevel: SketchLevel.Architect } },
    });

    expect(component.find("path").attributes("d")).toBe("M0 0 L100 0");
  });
});
