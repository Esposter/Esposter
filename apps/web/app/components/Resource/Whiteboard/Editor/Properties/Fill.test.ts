// @vitest-environment nuxt
import type { ShapeElement } from "vue-block-editor-headless";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceWhiteboardEditorPropertiesFill from "#src/components/Resource/Whiteboard/Editor/Properties/Fill.vue";
import { createWhiteboardEditState, WHITEBOARD_PROCESS } from "#src/services/whiteboard/constants.test";
import { useWhiteboardStore } from "#src/store/resource/whiteboard/index";
import { assert, describe, expect, test } from "vitest";

describe("resourceWhiteboardEditorPropertiesFill", () => {
  test("clearing a shape fill leaves it open", async () => {
    expect.hasAssertions();

    const whiteboardStore = useWhiteboardStore();
    const { editState } = storeToRefs(whiteboardStore);
    const shape: ShapeElement = { ...WHITEBOARD_PROCESS, fill: "#0000ff" };
    editState.value = createWhiteboardEditState({ elements: [shape] });
    const wrapper = await mountSuspendedInHost(ResourceWhiteboardEditorPropertiesFill, {
      props: { element: shape, index: 0 },
    });

    const noFillButton = wrapper.findAll("button").find((button) => button.text() === "No fill");
    assert.exists(noFillButton);
    await noFillButton.trigger("click");

    expect(editState.value.document).toStrictEqual({ elements: [{ ...shape, fill: "" }] });
  });
});
