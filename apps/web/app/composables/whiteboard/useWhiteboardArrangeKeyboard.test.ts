// @vitest-environment nuxt
import type { WhiteboardEditState } from "#src/models/whiteboard/WhiteboardEditState";

import { useWhiteboardArrangeKeyboard } from "#src/composables/whiteboard/useWhiteboardArrangeKeyboard";
import { createWhiteboardEditState, pressKey } from "#src/services/whiteboard/constants.test";
import { createProcessShape } from "#src/services/whiteboard/createProcessShape.test";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

// The stacking keys mounted as a surface, so their commands are bound for as long as the mount lasts
const mountArrangeKeyboard = (
  editState: Ref<WhiteboardEditState>,
  selectedIds: Ref<string[]>,
  isDeleteOpen: Ref<boolean> = ref(false),
) =>
  mountSuspended(
    defineComponent({
      render: () => h("div"),
      setup: () => {
        useWhiteboardArrangeKeyboard(editState, selectedIds, isDeleteOpen);
      },
    }),
  );

describe(useWhiteboardArrangeKeyboard, () => {
  const FIRST_ID = v7();
  const SECOND_ID = v7();
  const THIRD_ID = v7();

  test("the bracket keys stack the selection", async () => {
    expect.hasAssertions();

    const editState = ref(
      createWhiteboardEditState({
        elements: [createProcessShape(FIRST_ID), createProcessShape(SECOND_ID), createProcessShape(THIRD_ID)],
      }),
    );
    const selectedIds = ref([FIRST_ID, SECOND_ID]);
    await mountArrangeKeyboard(editState, selectedIds);

    pressKey({ bubbles: true, ctrlKey: true, key: "]" });

    expect(editState.value.document.elements.map(({ id }) => id)).toStrictEqual([THIRD_ID, FIRST_ID, SECOND_ID]);

    pressKey({ bubbles: true, ctrlKey: true, key: "[" });

    expect(editState.value.document.elements.map(({ id }) => id)).toStrictEqual([FIRST_ID, SECOND_ID, THIRD_ID]);
  });

  test("shift with the bracket keys sends the selection to the ends", async () => {
    expect.hasAssertions();

    // The shapes are drawn above the first element, so each shift key takes them to the one end the shift names
    const editState = ref(
      createWhiteboardEditState({
        elements: [createProcessShape(THIRD_ID), createProcessShape(FIRST_ID), createProcessShape(SECOND_ID)],
      }),
    );
    const selectedIds = ref([FIRST_ID, SECOND_ID]);
    await mountArrangeKeyboard(editState, selectedIds);

    pressKey({ bubbles: true, ctrlKey: true, key: "{", shiftKey: true });

    expect(editState.value.document.elements.map(({ id }) => id)).toStrictEqual([FIRST_ID, SECOND_ID, THIRD_ID]);

    pressKey({ bubbles: true, ctrlKey: true, key: "}", shiftKey: true });

    expect(editState.value.document.elements.map(({ id }) => id)).toStrictEqual([THIRD_ID, FIRST_ID, SECOND_ID]);
  });

  test("the stacking keys do nothing with no selection", async () => {
    expect.hasAssertions();

    const document = { elements: [createProcessShape(FIRST_ID), createProcessShape(SECOND_ID)] };
    const editState = ref(createWhiteboardEditState(document));
    const selectedIds = ref<string[]>([]);
    await mountArrangeKeyboard(editState, selectedIds);

    pressKey({ bubbles: true, ctrlKey: true, key: "]" });
    pressKey({ bubbles: true, ctrlKey: true, key: "}", shiftKey: true });

    expect(editState.value.document).toStrictEqual(document);
  });
});
