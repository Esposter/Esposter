import type { WhiteboardEditState } from "#src/models/whiteboard/WhiteboardEditState";
import type { WhiteboardHistoryEntry } from "#src/models/whiteboard/WhiteboardHistoryEntry";
import type { ArrowElement, PositionedDocument, ShapeElement } from "vue-block-editor-headless";

import { MAX_WHITEBOARD_HISTORY_SIZE } from "#src/services/resource/whiteboard/constants";
import { WHITEBOARD_DUPLICATE_OFFSET } from "#src/services/whiteboard/edit/constants";
import { createHistory } from "@esposter/shared";
import { v7 } from "uuid";
import { describe, onTestFinished } from "vitest";
import {
  ArrowheadKind,
  ArrowPathKind,
  CornerStyle,
  DashPattern,
  PositionedElementType,
  ShapeKind,
  SketchLevel,
  StrokeWidth,
  TextSize,
} from "vue-block-editor-headless";

export const WHITEBOARD_ARROW_ID = v7();
export const WHITEBOARD_PROCESS_ID = v7();

// A process shape at the origin, 100 by 100: its bottom point is at (50, 100)
export const WHITEBOARD_PROCESS: ShapeElement = {
  color: "",
  cornerStyle: CornerStyle.Sharp,
  dashPattern: DashPattern.Solid,
  fill: "#ffffff",
  height: 100,
  id: WHITEBOARD_PROCESS_ID,
  kind: ShapeKind.Process,
  sketchLevel: SketchLevel.Artist,
  strokeWidth: StrokeWidth.Medium,
  text: "",
  textSize: TextSize.Small,
  type: PositionedElementType.Shape,
  width: 100,
  x: 0,
  y: 0,
};
// An arrow bound at its start to the process's bottom point, free at its end
export const WHITEBOARD_ARROW: ArrowElement = {
  color: "",
  dashPattern: DashPattern.Solid,
  end: { arrowhead: ArrowheadKind.Triangle, point: { x: 150, y: 250 } },
  id: WHITEBOARD_ARROW_ID,
  label: "",
  pathKind: ArrowPathKind.Straight,
  sketchLevel: SketchLevel.Artist,
  start: { binding: { connectionPointIndex: 2, elementId: WHITEBOARD_PROCESS_ID }, point: { x: 50, y: 100 } },
  strokeWidth: StrokeWidth.Medium,
  textSize: TextSize.Small,
  type: PositionedElementType.Arrow,
};
// The arrow's copy once its shape and the arrow are duplicated together: both ends move by the duplicate offset
export const WHITEBOARD_ARROW_COPY_POINT = {
  x: WHITEBOARD_ARROW.start.point.x + WHITEBOARD_DUPLICATE_OFFSET,
  y: WHITEBOARD_ARROW.start.point.y + WHITEBOARD_DUPLICATE_OFFSET,
};
export const WHITEBOARD_ARROW_COPY_END = {
  arrowhead: ArrowheadKind.Triangle,
  point: {
    x: WHITEBOARD_ARROW.end.point.x + WHITEBOARD_DUPLICATE_OFFSET,
    y: WHITEBOARD_ARROW.end.point.y + WHITEBOARD_DUPLICATE_OFFSET,
  },
};

// A whiteboard's state at a document, with an undo history that keeps every edit a test makes
export const createWhiteboardEditState = (document: PositionedDocument): WhiteboardEditState => ({
  document,
  history: createHistory<WhiteboardHistoryEntry>(MAX_WHITEBOARD_HISTORY_SIZE),
});

// A process shape at a box, for the arrange tests that move and size boxes
export const createWhiteboardShape = (
  id: string,
  x: number,
  y: number,
  width: number,
  height: number,
): ShapeElement => ({ ...WHITEBOARD_PROCESS, height, id, width, x, y });

// A field of a tag appended to the page and focused, removed when the test ends, so a key typed into it is text
export const focusField = (tagName: string) => {
  const element = document.createElement(tagName);
  document.body.append(element);
  onTestFinished(() => {
    element.remove();
  });
  element.focus();
  return element;
};

// The event is dispatched on its target, so the target it reports is the element the key was pressed in
export const pressKey = (init: KeyboardEventInit, target: EventTarget = document.body): KeyboardEvent => {
  const event = new KeyboardEvent("keydown", init);
  target.dispatchEvent(event);
  return event;
};

describe.todo("constants");
