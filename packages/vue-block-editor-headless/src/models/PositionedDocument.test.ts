import type { PositionedDocument } from "#src/models/PositionedDocument";
import type { StickyNoteElement } from "#src/models/StickyNoteElement";
import type { StrokeElement } from "#src/models/StrokeElement";

import { DashPattern } from "#src/models/DashPattern";
import { positionedDocumentSchema } from "#src/models/PositionedDocument";
import { PositionedElementType } from "#src/models/PositionedElementType";
import { ShapeKind } from "#src/models/ShapeKind";
import { SketchLevel } from "#src/models/SketchLevel";
import { StrokeWidth } from "#src/models/StrokeWidth";
import { TextSize } from "#src/models/TextSize";
import { applyPositionedEdit } from "#src/services/applyPositionedEdit.test";
import { POSITIONED_FREE_ARROW, POSITIONED_RECTANGLE } from "#src/services/positionedConstants.test";
import { JsonPatchOperationType } from "@esposter/shared";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

describe("positionedDocumentSchema", () => {
  const POSITIONED_STROKE: StrokeElement = {
    color: "",
    id: v7(),
    points: [
      { x: 0, y: 0 },
      { x: 50, y: 50 },
    ],
    strokeWidth: StrokeWidth.Medium,
    type: PositionedElementType.Stroke,
  };
  const POSITIONED_DOCUMENT: PositionedDocument = { elements: [POSITIONED_RECTANGLE, POSITIONED_STROKE] };

  test("a document of typed elements parses back unchanged", () => {
    expect.hasAssertions();

    const stickyNoteId = v7();
    const stickyNote: StickyNoteElement = {
      color: "",
      dashPattern: DashPattern.Solid,
      fill: "#000000",
      height: 80,
      id: stickyNoteId,
      sketchLevel: SketchLevel.Artist,
      strokeWidth: StrokeWidth.Medium,
      text: "",
      textSize: TextSize.Small,
      type: PositionedElementType.StickyNote,
      width: 80,
      x: 300,
      y: 0,
    };
    const document: PositionedDocument = { elements: [POSITIONED_RECTANGLE, POSITIONED_FREE_ARROW, stickyNote] };
    const parsedDocument = positionedDocumentSchema.parse(document);

    expect(parsedDocument).toStrictEqual(document);
  });

  test("a repeated element id is refused", () => {
    expect.hasAssertions();

    const { error } = positionedDocumentSchema.safeParse({
      elements: [POSITIONED_RECTANGLE, { ...POSITIONED_RECTANGLE, kind: ShapeKind.Process }],
    });

    expect(error?.issues.map(({ path }) => path)).toStrictEqual([["elements", 1, "id"]]);
  });

  // A patch names its element by index and its property by path, so a refusal is the schema rejecting the value
  test("a colour that is not a hex colour is refused", () => {
    expect.hasAssertions();

    const editedDocument = applyPositionedEdit(POSITIONED_DOCUMENT, [
      { op: JsonPatchOperationType.Replace, path: "/elements/0/color", value: "red" },
    ]);

    expect(editedDocument).toBeUndefined();
  });

  test("a stored element without the new fields reads the defaults it draws at today", () => {
    expect.hasAssertions();

    const {
      color: _color,
      cornerStyle: _cornerStyle,
      dashPattern: _dashPattern,
      sketchLevel: _sketchLevel,
      strokeWidth: _strokeWidth,
      textSize: _textSize,
      ...storedRectangle
    } = POSITIONED_RECTANGLE;
    const { elements } = positionedDocumentSchema.parse({ elements: [storedRectangle] });

    expect(elements).toStrictEqual([POSITIONED_RECTANGLE]);
  });
});
