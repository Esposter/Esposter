import type { ArrowElement } from "#src/models/ArrowElement";
import type { PositionedDocument } from "#src/models/PositionedDocument";

import { ArrowheadKind } from "#src/models/ArrowheadKind";
import { ArrowPathKind } from "#src/models/ArrowPathKind";
import { DashPattern } from "#src/models/DashPattern";
import { PositionedElementType } from "#src/models/PositionedElementType";
import { SketchLevel } from "#src/models/SketchLevel";
import { StrokeWidth } from "#src/models/StrokeWidth";
import { TextSize } from "#src/models/TextSize";
import { applyPositionedEdit } from "#src/services/applyPositionedEdit.test";
import { deletePositionedElement } from "#src/services/deletePositionedElement";
import {
  POSITIONED_ARROW,
  POSITIONED_PROCESS,
  POSITIONED_PROCESS_ID,
  POSITIONED_RECTANGLE,
} from "#src/services/positionedConstants.test";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

describe(deletePositionedElement, () => {
  test("deleting a shape removes arrows bound only to it", () => {
    expect.hasAssertions();

    // Bound to the rectangle at its start and to the process at its end, so it survives with its start unbound
    const arrowToProcess: ArrowElement = {
      color: "",
      dashPattern: DashPattern.Solid,
      end: {
        arrowhead: ArrowheadKind.Triangle,
        binding: { connectionPointIndex: 3, elementId: POSITIONED_PROCESS_ID },
        point: { x: 200, y: 50 },
      },
      id: v7(),
      label: "",
      pathKind: ArrowPathKind.Straight,
      sketchLevel: SketchLevel.Artist,
      start: POSITIONED_ARROW.start,
      strokeWidth: StrokeWidth.Medium,
      textSize: TextSize.Small,
      type: PositionedElementType.Arrow,
    };
    const document: PositionedDocument = {
      elements: [POSITIONED_RECTANGLE, POSITIONED_PROCESS, arrowToProcess, POSITIONED_ARROW],
    };
    const operations = deletePositionedElement(document, 0);
    const remainingDocument = applyPositionedEdit(document, operations);

    expect(remainingDocument).toStrictEqual({
      elements: [POSITIONED_PROCESS, { ...arrowToProcess, start: { point: { x: 50, y: 100 } } }],
    });
  });
});
