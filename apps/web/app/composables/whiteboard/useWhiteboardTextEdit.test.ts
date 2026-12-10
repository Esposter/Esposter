// @vitest-environment happy-dom
import type { TextElement } from "vue-block-editor-headless";

import { useWhiteboardTextEdit } from "#src/composables/whiteboard/useWhiteboardTextEdit";
import {
  createWhiteboardEditState,
  pressKey,
  WHITEBOARD_PROCESS,
  WHITEBOARD_PROCESS_ID,
} from "#src/services/whiteboard/constants.test";
import { getDraftPlacement } from "#src/services/whiteboard/text/getDraftPlacement";
import { takeOne } from "@esposter/shared";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";
import {
  getTextPlacement,
  getTextWidth,
  HorizontalAlignment,
  PositionedElementType,
  TextSize,
} from "vue-block-editor-headless";

describe(useWhiteboardTextEdit, () => {
  const processShape = { ...WHITEBOARD_PROCESS, text: "a" };

  test("double clicking a shape edits its text in place", () => {
    expect.hasAssertions();

    const editState = ref(createWhiteboardEditState({ elements: [processShape] }));
    const { draft, onBlur, startTextEdit } = useWhiteboardTextEdit(editState);

    startTextEdit(WHITEBOARD_PROCESS_ID);

    expect(draft.value).toBe("a");

    draft.value = "ab";
    onBlur();

    expect(editState.value.document).toStrictEqual({ elements: [{ ...processShape, text: "ab" }] });
  });

  test("a composition writes its patch once, on commit, and not while it is composed", () => {
    expect.hasAssertions();

    const editState = ref(createWhiteboardEditState({ elements: [processShape] }));
    const { draft, onCompositionEnd, onCompositionStart, onKeydown, startTextEdit } = useWhiteboardTextEdit(editState);

    startTextEdit(WHITEBOARD_PROCESS_ID);
    onCompositionStart();
    draft.value = "a";

    expect(editState.value.history.past).toHaveLength(0);

    onCompositionEnd();
    draft.value = "ab";

    expect(editState.value.history.past).toHaveLength(0);

    onKeydown(pressKey({ key: "Enter" }));

    expect(editState.value.document).toStrictEqual({ elements: [{ ...processShape, text: "ab" }] });
    expect(editState.value.history.past).toHaveLength(1);
  });

  test("enter during a composition does not commit the edit", () => {
    expect.hasAssertions();

    const editState = ref(createWhiteboardEditState({ elements: [processShape] }));
    const { onCompositionStart, onKeydown, startTextEdit, textEdit } = useWhiteboardTextEdit(editState);

    startTextEdit(WHITEBOARD_PROCESS_ID);
    onCompositionStart();
    onKeydown(pressKey({ isComposing: true, key: "Enter" }));

    expect(textEdit.value).toStrictEqual({
      draft: "a",
      elementId: WHITEBOARD_PROCESS_ID,
      isCommitPending: false,
      isComposing: true,
    });
    expect(editState.value.history.past).toHaveLength(0);
  });

  test("a blur during a composition commits once the composition ends", () => {
    expect.hasAssertions();

    const editState = ref(createWhiteboardEditState({ elements: [processShape] }));
    const { draft, onBlur, onCompositionEnd, onCompositionStart, startTextEdit } = useWhiteboardTextEdit(editState);

    startTextEdit(WHITEBOARD_PROCESS_ID);
    onCompositionStart();
    draft.value = "ab";
    onBlur();

    expect(editState.value.history.past).toHaveLength(0);

    onCompositionEnd();

    expect(editState.value.document).toStrictEqual({ elements: [{ ...processShape, text: "ab" }] });
  });

  test("escape discards the edit, so the text it drafted is never written", () => {
    expect.hasAssertions();

    const editState = ref(createWhiteboardEditState({ elements: [processShape] }));
    const { draft, onKeydown, startTextEdit, textEdit } = useWhiteboardTextEdit(editState);

    startTextEdit(WHITEBOARD_PROCESS_ID);
    draft.value = "ab";
    onKeydown(pressKey({ key: "Escape" }));

    expect(textEdit.value).toBeUndefined();
    expect(editState.value.document).toStrictEqual({ elements: [processShape] });
    expect(editState.value.history.past).toHaveLength(0);
  });

  test("auto width grows the box as a longer line is committed", () => {
    expect.hasAssertions();

    const textBox: TextElement = {
      color: "",
      id: v7(),
      isWrapped: false,
      text: "a",
      textSize: TextSize.Small,
      type: PositionedElementType.Text,
      width: getTextWidth("a", TextSize.Small),
      x: 0,
      y: 0,
    };
    const editState = ref(createWhiteboardEditState({ elements: [textBox] }));
    const { draft, onBlur, startTextEdit } = useWhiteboardTextEdit(editState);

    startTextEdit(textBox.id);
    draft.value = "ab";
    onBlur();

    expect(editState.value.document).toStrictEqual({
      elements: [{ ...textBox, text: "ab", width: getTextWidth("ab", TextSize.Small) }],
    });
  });

  test("committing does not move the text", () => {
    expect.hasAssertions();

    // A right-aligned box is anchored at its right edge, so a box that grew on commit would move a text drawn from its
    // Old edge
    const textBox: TextElement = {
      color: "",
      horizontalAlignment: HorizontalAlignment.Right,
      id: v7(),
      isWrapped: false,
      text: "a",
      textSize: TextSize.Small,
      type: PositionedElementType.Text,
      width: getTextWidth("a", TextSize.Small),
      x: 200,
      y: 0,
    };
    const editState = ref(createWhiteboardEditState({ elements: [textBox] }));
    const { draft, onBlur, startTextEdit } = useWhiteboardTextEdit(editState);

    startTextEdit(textBox.id);
    draft.value = "ab";
    const draftPlacement = getDraftPlacement(textBox, draft.value);
    onBlur();

    expect(draftPlacement).toStrictEqual(getTextPlacement(takeOne(editState.value.document.elements, 0)));
  });
});
