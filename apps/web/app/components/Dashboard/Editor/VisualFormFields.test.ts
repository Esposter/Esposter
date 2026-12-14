// @vitest-environment nuxt
import { Visual } from "#shared/models/dashboard/data/Visual";
import { VisualType } from "#shared/models/dashboard/data/VisualType";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import DashboardEditorVisualFormFields from "#src/components/Dashboard/Editor/VisualFormFields.vue";
import { setFieldValue } from "#src/components/Ui/setFieldValue.test";
import { describe, expect, test } from "vitest";

describe("dashboardEditorVisualFormFields", () => {
  const altText = "a";

  test("editing a card offers its label and its alternative text", async () => {
    expect.hasAssertions();

    const wrapper = await mountSuspendedInHost(DashboardEditorVisualFormFields, {
      props: { modelValue: new Visual({ type: VisualType.Card }) },
    });

    expect(wrapper.findAll('[role="combobox"]').map((select) => select.attributes("aria-label"))).toStrictEqual([
      "Visual type",
    ]);
    expect(wrapper.findAll("label").map((field) => field.text())).toStrictEqual(["Label", "Alternative text"]);
  });

  test("editing a table offers no extra settings", async () => {
    expect.hasAssertions();

    const wrapper = await mountSuspendedInHost(DashboardEditorVisualFormFields, {
      props: { modelValue: new Visual({ type: VisualType.Table }) },
    });

    expect(wrapper.findAll('[role="combobox"]').map((select) => select.attributes("aria-label"))).toStrictEqual([
      "Visual type",
    ]);
    expect(wrapper.findAll("label").map((field) => field.text())).toStrictEqual(["Alternative text"]);
  });

  test("the owner describes a visual", async () => {
    expect.hasAssertions();

    const visual = new Visual({ type: VisualType.Bar });
    const wrapper = await mountSuspendedInHost(DashboardEditorVisualFormFields, { props: { modelValue: visual } });
    await setFieldValue(wrapper, "Alternative text", altText);

    expect(visual.altText).toBe(altText);
  });
});
