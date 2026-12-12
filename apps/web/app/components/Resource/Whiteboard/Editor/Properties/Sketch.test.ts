// @vitest-environment nuxt
import type { ShapeElement } from "vue-block-editor-headless";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceWhiteboardEditorPropertiesSketch from "#src/components/Resource/Whiteboard/Editor/Properties/Sketch.vue";
import { createWhiteboardEditState, WHITEBOARD_PROCESS } from "#src/services/whiteboard/constants.test";
import { useWhiteboardStore } from "#src/store/resource/whiteboard/index";
import { assert, describe, expect, test } from "vitest";
import { ShapeKind, SketchLevel } from "vue-block-editor-headless";

describe("resourceWhiteboardEditorPropertiesSketch", () => {
  test("architect draws a shape with straight edges", async () => {
    expect.hasAssertions();

    const whiteboardStore = useWhiteboardStore();
    const { editState } = storeToRefs(whiteboardStore);
    editState.value = createWhiteboardEditState({ elements: [WHITEBOARD_PROCESS] });
    const wrapper = await mountSuspendedInHost(ResourceWhiteboardEditorPropertiesSketch, {
      props: { element: WHITEBOARD_PROCESS, index: 0 },
    });

    const architectButton = wrapper.findAll("button").find((button) => button.text() === "Architect");
    assert.exists(architectButton);
    await architectButton.trigger("click");

    expect(editState.value.document).toStrictEqual({
      elements: [{ ...WHITEBOARD_PROCESS, sketchLevel: SketchLevel.Architect }],
    });
  });

  test("an ellipse offers no corner setting", async () => {
    expect.hasAssertions();

    const ellipse: ShapeElement = { ...WHITEBOARD_PROCESS, kind: ShapeKind.Ellipse };
    const processWrapper = await mountSuspendedInHost(ResourceWhiteboardEditorPropertiesSketch, {
      props: { element: WHITEBOARD_PROCESS, index: 0 },
    });
    const ellipseWrapper = await mountSuspendedInHost(ResourceWhiteboardEditorPropertiesSketch, {
      props: { element: ellipse, index: 0 },
    });

    expect(processWrapper.findAll("button").map((button) => button.text())).toStrictEqual([
      "Architect",
      "Artist",
      "Cartoonist",
      "Sharp",
      "Round",
    ]);
    expect(ellipseWrapper.findAll("button").map((button) => button.text())).toStrictEqual([
      "Architect",
      "Artist",
      "Cartoonist",
    ]);
  });
});
