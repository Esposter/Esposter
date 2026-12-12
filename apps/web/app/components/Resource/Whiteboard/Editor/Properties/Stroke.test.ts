// @vitest-environment nuxt
import type { ShapeElement } from "vue-block-editor-headless";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceWhiteboardEditorPropertiesStroke from "#src/components/Resource/Whiteboard/Editor/Properties/Stroke.vue";
import { createWhiteboardEditState, WHITEBOARD_PROCESS } from "#src/services/whiteboard/constants.test";
import { useWhiteboardStore } from "#src/store/resource/whiteboard/index";
import { assert, describe, expect, test } from "vitest";
import { StrokeWidth } from "vue-block-editor-headless";

describe("resourceWhiteboardEditorPropertiesStroke", () => {
  test("clearing a colour returns the element to the page text colour", async () => {
    expect.hasAssertions();

    const whiteboardStore = useWhiteboardStore();
    const { editState } = storeToRefs(whiteboardStore);
    const shape: ShapeElement = { ...WHITEBOARD_PROCESS, color: "#ff0000" };
    editState.value = createWhiteboardEditState({ elements: [shape] });
    const wrapper = await mountSuspendedInHost(ResourceWhiteboardEditorPropertiesStroke, {
      props: { element: shape, index: 0 },
    });

    const clearColourButton = wrapper.findAll("button").find((button) => button.text() === "Clear colour");
    assert.exists(clearColourButton);
    await clearColourButton.trigger("click");

    expect(editState.value.document).toStrictEqual({ elements: [{ ...shape, color: "" }] });
  });

  test("a bold width is committed to the element", async () => {
    expect.hasAssertions();

    const whiteboardStore = useWhiteboardStore();
    const { editState } = storeToRefs(whiteboardStore);
    editState.value = createWhiteboardEditState({ elements: [WHITEBOARD_PROCESS] });
    const wrapper = await mountSuspendedInHost(ResourceWhiteboardEditorPropertiesStroke, {
      props: { element: WHITEBOARD_PROCESS, index: 0 },
    });

    const boldButton = wrapper.findAll("button").find((button) => button.text() === "Bold");
    assert.exists(boldButton);
    await boldButton.trigger("click");

    expect(editState.value.document).toStrictEqual({
      elements: [{ ...WHITEBOARD_PROCESS, strokeWidth: StrokeWidth.Bold }],
    });
  });
});
