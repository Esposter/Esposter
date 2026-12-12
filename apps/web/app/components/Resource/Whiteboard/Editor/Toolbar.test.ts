// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceWhiteboardEditorToolbar from "#src/components/Resource/Whiteboard/Editor/Toolbar.vue";
import { describe, expect, test } from "vitest";

describe("resourceWhiteboardEditorToolbar", () => {
  test("the toolbar offers no snap toggle", async () => {
    expect.hasAssertions();

    const wrapper = await mountSuspendedInHost(ResourceWhiteboardEditorToolbar);

    // The tools are drawn, so an empty toolbar cannot pass for one with no snap toggle
    expect(wrapper.find('button[aria-label="Freehand"]').exists()).toBe(true);
    expect(wrapper.find('button[aria-label="Snap to grid"]').exists()).toBe(false);
  });
});
