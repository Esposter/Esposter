import type { PositionedDocument } from "vue-block-editor-headless";

import { DistributeAxis } from "#src/models/whiteboard/DistributeAxis";
import { getDistributeOperations } from "#src/services/whiteboard/arrange/getDistributeOperations";
import { createWhiteboardShape } from "#src/services/whiteboard/constants.test";
import { applyPatches } from "@esposter/shared";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

describe(getDistributeOperations, () => {
  const FIRST_ID = v7();
  const SECOND_ID = v7();
  const THIRD_ID = v7();

  test("distributing horizontally makes every gap equal", () => {
    expect.hasAssertions();

    // The three shapes span from 0 to 580 and their widths total 230, so the two gaps share the 350 left over,
    // 175 each. The first and last hold still
    const document: PositionedDocument = {
      elements: [
        createWhiteboardShape(THIRD_ID, 500, 0, 80, 100),
        createWhiteboardShape(FIRST_ID, 0, 0, 100, 100),
        createWhiteboardShape(SECOND_ID, 150, 0, 50, 100),
      ],
    };
    const operations = getDistributeOperations(document, [FIRST_ID, SECOND_ID, THIRD_ID], DistributeAxis.Horizontal);

    expect(applyPatches(document, operations).document.elements).toStrictEqual([
      createWhiteboardShape(THIRD_ID, 500, 0, 80, 100),
      createWhiteboardShape(FIRST_ID, 0, 0, 100, 100),
      createWhiteboardShape(SECOND_ID, 275, 0, 50, 100),
    ]);
  });

  test("distributing vertically makes every gap equal", () => {
    expect.hasAssertions();

    const document: PositionedDocument = {
      elements: [
        createWhiteboardShape(FIRST_ID, 0, 0, 100, 100),
        createWhiteboardShape(SECOND_ID, 0, 150, 100, 50),
        createWhiteboardShape(THIRD_ID, 0, 500, 100, 80),
      ],
    };
    const operations = getDistributeOperations(document, [FIRST_ID, SECOND_ID, THIRD_ID], DistributeAxis.Vertical);

    expect(applyPatches(document, operations).document.elements).toStrictEqual([
      createWhiteboardShape(FIRST_ID, 0, 0, 100, 100),
      createWhiteboardShape(SECOND_ID, 0, 275, 100, 50),
      createWhiteboardShape(THIRD_ID, 0, 500, 100, 80),
    ]);
  });

  test("distribute is disabled below three boxes", () => {
    expect.hasAssertions();

    const document: PositionedDocument = {
      elements: [createWhiteboardShape(FIRST_ID, 0, 0, 100, 100), createWhiteboardShape(SECOND_ID, 300, 0, 100, 100)],
    };

    expect(getDistributeOperations(document, [FIRST_ID, SECOND_ID], DistributeAxis.Horizontal)).toStrictEqual([]);
  });

  test("distribute of boxes that do not span the others is unchanged", () => {
    expect.hasAssertions();

    // The first box starts first but ends at 120, before the last box ends at 500, and the last box ends last but
    // Starts at 400, after the first. The three widths total 420 of the 500 span, so the gaps share the other 80, 40
    // Each, and the middle box moves from 150 to 160
    const document: PositionedDocument = {
      elements: [
        createWhiteboardShape(FIRST_ID, 0, 0, 120, 100),
        createWhiteboardShape(SECOND_ID, 150, 0, 200, 100),
        createWhiteboardShape(THIRD_ID, 400, 0, 100, 100),
      ],
    };
    const operations = getDistributeOperations(document, [FIRST_ID, SECOND_ID, THIRD_ID], DistributeAxis.Horizontal);

    expect(applyPatches(document, operations).document.elements).toStrictEqual([
      createWhiteboardShape(FIRST_ID, 0, 0, 120, 100),
      createWhiteboardShape(SECOND_ID, 160, 0, 200, 100),
      createWhiteboardShape(THIRD_ID, 400, 0, 100, 100),
    ]);
  });

  test("a box lying inside another's span never moves the box that ends furthest", () => {
    expect.hasAssertions();

    // The second shape ends furthest, at 250, though the third starts after it, so the third is spaced and the second
    // Holds still
    const document: PositionedDocument = {
      elements: [
        createWhiteboardShape(FIRST_ID, 0, 0, 100, 100),
        createWhiteboardShape(SECOND_ID, 50, 0, 200, 100),
        createWhiteboardShape(THIRD_ID, 120, 0, 20, 100),
      ],
    };
    const operations = getDistributeOperations(document, [FIRST_ID, SECOND_ID, THIRD_ID], DistributeAxis.Horizontal);

    expect(applyPatches(document, operations).document.elements.find(({ id }) => id === SECOND_ID)).toHaveProperty(
      "x",
      50,
    );
  });

  test("a box that spans the others disables distribute", () => {
    expect.hasAssertions();

    // The first shape starts at the left of the others and ends at the right of them, so it is both outer edges and
    // There is no outer pair to keep
    const document: PositionedDocument = {
      elements: [
        createWhiteboardShape(FIRST_ID, 0, 0, 500, 100),
        createWhiteboardShape(SECOND_ID, 100, 0, 50, 100),
        createWhiteboardShape(THIRD_ID, 300, 0, 50, 100),
      ],
    };

    expect(getDistributeOperations(document, [FIRST_ID, SECOND_ID, THIRD_ID], DistributeAxis.Horizontal)).toStrictEqual(
      [],
    );
  });
});
