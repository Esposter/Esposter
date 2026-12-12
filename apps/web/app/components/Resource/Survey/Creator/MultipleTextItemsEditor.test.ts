// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceSurveyCreatorMultipleTextItemsEditor from "#src/components/Resource/Survey/Creator/MultipleTextItemsEditor.vue";
import { chooseOption, submitForm } from "#src/components/Ui/driveFields.test";
import UiSelect from "#src/components/Ui/Select/Index.vue";
import { describe, expect, test, vi } from "vitest";
import { SurveyMultipleTextItemInputType } from "vue-survey-engine-headless";

describe("resourceSurveyCreatorMultipleTextItemsEditor", () => {
  test("an item added and given an input type reaches the list", async () => {
    expect.hasAssertions();

    const onUpdate = vi.fn<(items: unknown[]) => void>();
    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorMultipleTextItemsEditor, {
      attrs: { "onUpdate:modelValue": onUpdate },
      props: { label: "Items", modelValue: [] },
    });
    await wrapper.find('input[placeholder="Item name"]').setValue("Email");
    await submitForm(wrapper);
    await nextTick();
    await chooseOption(wrapper.getComponent(UiSelect), SurveyMultipleTextItemInputType.Email);
    await nextTick();

    expect(onUpdate.mock.calls).toStrictEqual([
      [[{ inputType: SurveyMultipleTextItemInputType.Text, isRequired: false, name: "Email", title: "Email" }]],
      [[{ inputType: SurveyMultipleTextItemInputType.Email, isRequired: false, name: "Email", title: "Email" }]],
    ]);
  });
});
