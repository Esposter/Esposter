// @vitest-environment nuxt
import ResourceSurveyCreatorMultipleTextItemsEditor from "#src/components/Resource/Survey/Creator/MultipleTextItemsEditor.vue";
import { chooseOption, submitForm } from "#src/components/Ui/driveFields.test";
import UiSelect from "#src/components/Ui/Select/Index.vue";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, test } from "vitest";
import { SurveyMultipleTextItemInputType } from "vue-survey-engine-headless";

describe("resourceSurveyCreatorMultipleTextItemsEditor", () => {
  test("an item added and given an input type reaches the list", async () => {
    expect.hasAssertions();

    const wrapper = await mountSuspended(ResourceSurveyCreatorMultipleTextItemsEditor, {
      props: { label: "Items", modelValue: [] },
    });
    await wrapper.find('input[placeholder="Item name"]').setValue("Email");
    await submitForm(wrapper);
    await nextTick();
    await chooseOption(wrapper.getComponent(UiSelect), SurveyMultipleTextItemInputType.Email);
    await nextTick();

    expect(wrapper.emitted("update:modelValue")).toStrictEqual([
      [[{ inputType: SurveyMultipleTextItemInputType.Text, isRequired: false, name: "Email", title: "Email" }]],
      [[{ inputType: SurveyMultipleTextItemInputType.Email, isRequired: false, name: "Email", title: "Email" }]],
    ]);
  });
});
