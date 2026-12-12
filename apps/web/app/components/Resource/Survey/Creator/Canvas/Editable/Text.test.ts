// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceSurveyCreatorCanvasEditableText from "#src/components/Resource/Survey/Creator/Canvas/Editable/Text.vue";
import { describe, expect, test, vi } from "vitest";

describe("resourceSurveyCreatorCanvasEditableText", () => {
  test("escape restores the title", async () => {
    expect.hasAssertions();

    const onUpdateModelValue = vi.fn<(text: string) => void>();
    const component = await mountSuspendedInHost(ResourceSurveyCreatorCanvasEditableText, {
      attrs: { "onUpdate:modelValue": onUpdateModelValue },
      props: { label: "Title", modelValue: "a" },
    });
    await component.get("button").trigger("click");
    await component.get("input").setValue(" ");
    await component.get("input").trigger("keydown", { key: "Escape" });

    expect(component.get("button").text()).toBe("a");
    expect(onUpdateModelValue).not.toHaveBeenCalled();
  });
});
