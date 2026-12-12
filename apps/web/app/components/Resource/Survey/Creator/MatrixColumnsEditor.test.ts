// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceSurveyCreatorChoiceListEditor from "#src/components/Resource/Survey/Creator/ChoiceListEditor.vue";
import { getButtonByText } from "#src/components/Resource/Survey/Creator/getButtonByText.test";
import ResourceSurveyCreatorMatrixColumnsEditor from "#src/components/Resource/Survey/Creator/MatrixColumnsEditor.vue";
import UiConfirmDialog from "#src/components/Ui/ConfirmDialog.vue";
import { chooseOption, submitForm } from "#src/components/Ui/driveFields.test";
import UiSelect from "#src/components/Ui/Select/Index.vue";
import UiTextField from "#src/components/Ui/TextField.vue";
import { assert, describe, expect, test } from "vitest";
import { SurveyMatrixCellType } from "vue-survey-engine-headless";

describe("resourceSurveyCreatorMatrixColumnsEditor", () => {
  const often = { cellType: SurveyMatrixCellType.Text, choices: [], isRequired: false, name: "Often", title: "Often" };

  test("owner adds, renames and removes a matrix column", async () => {
    expect.hasAssertions();

    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorMatrixColumnsEditor, {
      props: { label: "Columns", modelValue: [] },
    });
    await wrapper.find('input[placeholder="Column title"]').setValue("Often");
    await submitForm(wrapper);
    await nextTick();
    await wrapper.findAllComponents(UiTextField)[0]?.get("input").setValue("Sometimes");
    await nextTick();
    await wrapper.find('button[aria-label="Remove column 1"]').trigger("click");
    await getButtonByText(wrapper, "Remove")?.trigger("click");
    await nextTick();

    expect(wrapper.findComponent(ResourceSurveyCreatorMatrixColumnsEditor).emitted("update:modelValue")).toStrictEqual([
      [[{ cellType: SurveyMatrixCellType.Text, choices: [], isRequired: false, name: "Often", title: "Often" }]],
      [[{ cellType: SurveyMatrixCellType.Text, choices: [], isRequired: false, name: "Sometimes", title: "Often" }]],
      [[]],
    ]);
  });

  test("removing a row asks first, and removes it once confirmed", async () => {
    expect.hasAssertions();

    const sometimes = {
      cellType: SurveyMatrixCellType.Text,
      choices: [],
      isRequired: false,
      name: "Sometimes",
      title: "Sometimes",
    };
    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorMatrixColumnsEditor, {
      props: { label: "Columns", modelValue: [often, sometimes] },
    });
    await wrapper.find('button[aria-label="Remove column 1"]').trigger("click");
    await nextTick();

    expect(
      wrapper.findComponent(ResourceSurveyCreatorMatrixColumnsEditor).emitted("update:modelValue"),
    ).toBeUndefined();

    await getButtonByText(wrapper, "Remove")?.trigger("click");
    await nextTick();

    expect(wrapper.findComponent(ResourceSurveyCreatorMatrixColumnsEditor).emitted("update:modelValue")).toStrictEqual([
      [[sometimes]],
    ]);
  });

  test("declining leaves the row", async () => {
    expect.hasAssertions();

    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorMatrixColumnsEditor, {
      props: { label: "Columns", modelValue: [often] },
    });
    await wrapper.find('button[aria-label="Remove column 1"]').trigger("click");

    expect(wrapper.findComponent(UiConfirmDialog).props("title")).toBe("Remove column 1?");

    const cancelButton = getButtonByText(wrapper, "Cancel");
    assert.exists(cancelButton);
    await cancelButton.trigger("click");
    await nextTick();

    expect(wrapper.find('button[aria-label="Remove column 1"]').exists()).toBe(true);
    expect(
      wrapper.findComponent(ResourceSurveyCreatorMatrixColumnsEditor).emitted("update:modelValue"),
    ).toBeUndefined();
  });

  test("a dynamic matrix column's cell type is set, and a choice cell takes its own choices", async () => {
    expect.hasAssertions();

    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorMatrixColumnsEditor, {
      props: {
        label: "Columns",
        modelValue: [{ cellType: SurveyMatrixCellType.Text, choices: [], isRequired: false, name: "often", title: "" }],
      },
    });
    await chooseOption(wrapper.getComponent(UiSelect), SurveyMatrixCellType.Dropdown);
    await nextTick();

    expect(wrapper.findComponent(ResourceSurveyCreatorMatrixColumnsEditor).emitted("update:modelValue")).toStrictEqual([
      [[{ cellType: SurveyMatrixCellType.Dropdown, choices: [], isRequired: false, name: "often", title: "" }]],
    ]);
    expect(wrapper.findComponent(ResourceSurveyCreatorChoiceListEditor).exists()).toBe(true);
  });
});
