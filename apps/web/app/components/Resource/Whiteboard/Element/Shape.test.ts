// @vitest-environment happy-dom
import { mountInHost } from "#shared/test/mountInHost.test";
import ResourceWhiteboardElementShape from "#src/components/Resource/Whiteboard/Element/Shape.vue";
import { WHITEBOARD_TEXT_COLOR } from "#src/services/whiteboard/palette/constants";
import { setupPinia } from "#src/store/setupPinia.test";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";
import {
  CornerStyle,
  DashPattern,
  EXPORT_LINE_COLOR,
  PositionedElementType,
  ShapeKind,
  SketchLevel,
  STROKE_DASH_LENGTH,
  STROKE_GAP_LENGTH,
  StrokeWidth,
  TextSize,
  toShapeSvg,
} from "vue-block-editor-headless";

// The value of an attribute the export writes on the outline, so the canvas can be checked against the export
const readExportAttribute = (svg: string, name: string): string | undefined =>
  new RegExp(`${name}="([^"]*)"`, "u").exec(svg)?.[1];

describe("resourceWhiteboardElementShape", () => {
  setupPinia();

  const shape = {
    color: "",
    cornerStyle: CornerStyle.Sharp,
    dashPattern: DashPattern.Solid,
    fill: "",
    height: 80,
    id: v7(),
    kind: ShapeKind.Process,
    sketchLevel: SketchLevel.Artist,
    strokeWidth: StrokeWidth.Medium,
    text: "a",
    textSize: TextSize.Small,
    type: PositionedElementType.Shape,
    width: 120,
    x: 0,
    y: 0,
  } as const;

  test("a shape draws the same hand-drawn outline on every render", () => {
    expect.hasAssertions();

    const filledShape = { ...shape, fill: "#ffffff", text: "" } as const;
    const renderOutline = () =>
      mountInHost(ResourceWhiteboardElementShape, { props: { shape: filledShape } })
        .find("path")
        .attributes("d");

    const firstOutline = renderOutline();
    const secondOutline = renderOutline();
    const exportedOutline = /<path d="(?<outline>[^"]*)"/u.exec(toShapeSvg(filledShape))?.groups?.outline;

    expect(secondOutline).toBe(firstOutline);
    expect(firstOutline).toBe(exportedOutline);
  });

  test("a chosen colour draws the outline and the text", () => {
    expect.hasAssertions();

    const component = mountInHost(ResourceWhiteboardElementShape, { props: { shape: { ...shape, color: "#ff0000" } } });

    expect(component.find("path").attributes("stroke")).toBe("#ff0000");
    expect(component.find("text").attributes("fill")).toBe("#ff0000");
  });

  test("an element with no colour draws in the page text colour", () => {
    expect.hasAssertions();

    const component = mountInHost(ResourceWhiteboardElementShape, { props: { shape } });

    expect(component.find("path").attributes("stroke")).toBe(WHITEBOARD_TEXT_COLOR);
    expect(component.find("text").attributes("fill")).toBe(WHITEBOARD_TEXT_COLOR);
  });

  test("a shape with no fill draws an open outline", () => {
    expect.hasAssertions();

    const component = mountInHost(ResourceWhiteboardElementShape, { props: { shape } });

    expect(component.find("path").attributes("fill")).toBe("none");
    expect(readExportAttribute(toShapeSvg(shape), "fill")).toBe("none");
  });

  test("an outline with no colour follows the theme on an open shape and is dark on a filled one, as the export draws it", () => {
    expect.hasAssertions();

    const filledShape = { ...shape, fill: "#ffffff" } as const;
    const openComponent = mountInHost(ResourceWhiteboardElementShape, { props: { shape } });
    const filledComponent = mountInHost(ResourceWhiteboardElementShape, { props: { shape: filledShape } });

    expect(openComponent.find("path").attributes("stroke")).toBe(WHITEBOARD_TEXT_COLOR);
    expect(filledComponent.find("path").attributes("stroke")).toBe(EXPORT_LINE_COLOR);
    expect(readExportAttribute(toShapeSvg(filledShape), "stroke")).toBe(EXPORT_LINE_COLOR);
  });

  test("a dashed outline draws with gaps on the canvas and in the export", () => {
    expect.hasAssertions();

    const dashedShape = { ...shape, dashPattern: DashPattern.Dashed } as const;
    const component = mountInHost(ResourceWhiteboardElementShape, { props: { shape: dashedShape } });

    expect(component.find("path").attributes("stroke-dasharray")).toBe(`${STROKE_DASH_LENGTH} ${STROKE_GAP_LENGTH}`);
    expect(component.find("path").attributes("stroke-dasharray")).toBe(
      readExportAttribute(toShapeSvg(dashedShape), "stroke-dasharray"),
    );
  });

  test("a bold width draws the outline and the export at bold", () => {
    expect.hasAssertions();

    const boldShape = { ...shape, strokeWidth: StrokeWidth.Bold } as const;
    const component = mountInHost(ResourceWhiteboardElementShape, { props: { shape: boldShape } });

    expect(component.find("path").attributes("stroke-width")).toBe(`${StrokeWidth.Bold}`);
    expect(readExportAttribute(toShapeSvg(boldShape), "stroke-width")).toBe(`${StrokeWidth.Bold}`);
  });

  test("architect draws a shape with straight edges", () => {
    expect.hasAssertions();

    const architectShape = { ...shape, sketchLevel: SketchLevel.Architect } as const;
    const component = mountInHost(ResourceWhiteboardElementShape, { props: { shape: architectShape } });

    expect(component.find("path").attributes("d")).toBe("M0 0 L120 0 L120 80 L0 80 Z");
  });

  test("round corners curve the outline", () => {
    expect.hasAssertions();

    // Architect, so the sketch draws no offset and the corners land on the same points every run
    const roundShape = { ...shape, cornerStyle: CornerStyle.Round, sketchLevel: SketchLevel.Architect } as const;
    const outline = mountInHost(ResourceWhiteboardElementShape, { props: { shape: roundShape } })
      .find("path")
      .attributes("d");

    expect(outline).toBe("M0 12 Q0 0 12 0 L108 0 Q120 0 120 12 L120 68 Q120 80 108 80 L12 80 Q0 80 0 68 Z");
    expect(outline).toBe(/<path d="(?<outline>[^"]*)"/u.exec(toShapeSvg(roundShape))?.groups?.outline);
  });
});
