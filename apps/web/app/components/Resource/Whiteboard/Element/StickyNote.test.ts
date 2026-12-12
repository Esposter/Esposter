// @vitest-environment happy-dom
import { mountInHost } from "#shared/test/mountInHost.test";
import ResourceWhiteboardElementStickyNote from "#src/components/Resource/Whiteboard/Element/StickyNote.vue";
import { setupPinia } from "#src/store/setupPinia.test";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";
import { DashPattern, PositionedElementType, SketchLevel, StrokeWidth, TextSize } from "vue-block-editor-headless";

describe("resourceWhiteboardElementStickyNote", () => {
  setupPinia();

  test("a sticky note takes a fill and text", () => {
    expect.hasAssertions();

    const stickyNote = {
      color: "",
      dashPattern: DashPattern.Solid,
      fill: "#fde68a",
      height: 120,
      id: v7(),
      sketchLevel: SketchLevel.Artist,
      strokeWidth: StrokeWidth.Medium,
      text: "a",
      textSize: TextSize.Small,
      type: PositionedElementType.StickyNote,
      width: 160,
      x: 0,
      y: 0,
    } as const;

    const wrapper = mountInHost(ResourceWhiteboardElementStickyNote, { props: { stickyNote } });

    expect(wrapper.find("path").attributes("fill")).toBe(stickyNote.fill);
    expect(wrapper.find("text").text()).toBe(stickyNote.text);
  });
});
