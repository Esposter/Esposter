// @vitest-environment nuxt
import type { SurveyMatrixColumn } from "vue-survey-engine-headless";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import { getButtonByText } from "#src/components/Resource/Survey/Creator/getButtonByText.test";
import { getFieldByLabel } from "#src/components/Resource/Survey/Creator/getFieldByLabel.test";
import ResourceSurveyCreatorMatrixColumnsEditor from "#src/components/Resource/Survey/Creator/MatrixColumnsEditor.vue";
import { chooseOption } from "#src/components/Ui/chooseOption.test";
import { getDialogTitle } from "#src/components/Ui/getDialogTitle.test";
import { submitForm } from "#src/components/Ui/submitForm.test";
import { assert, describe, expect, test, vi } from "vitest";
import { SurveyMatrixCellType } from "vue-survey-engine-headless";

// The title the confirm's dialog names itself with
describe("resourceSurveyCreatorMatrixColumnsEditor", () => {
  const often = { cellType: SurveyMatrixCellType.Text, choices: [], isRequired: false, name: "Often", title: "Often" };

  test("owner adds, renames and removes a matrix column", async () => {
    expect.hasAssertions();

    // The parent holds the columns it is sent, as a form does, so each change is compared with the last one it wrote,
    // Not with the list it was mounted with
    const columns = ref<SurveyMatrixColumn[]>([]);
    const onUpdate = vi.fn<(next: SurveyMatrixColumn[]) => void>((next) => {
      columns.value = next;
    });
    const wrapper = await mountSuspendedInHost(
      defineComponent({
        render: () =>
          h(ResourceSurveyCreatorMatrixColumnsEditor, {
            label: "Columns",
            modelValue: columns.value,
            "onUpdate:modelValue": onUpdate,
          }),
      }),
    );
    await wrapper.find('input[placeholder="Column title"]').setValue("Often");
    await submitForm(wrapper);
    await nextTick();
    await getFieldByLabel(wrapper, "Name").setValue("Sometimes");
    await nextTick();
    await wrapper.find('button[aria-label="Remove column 1"]').trigger("click");
    await getButtonByText(wrapper, "Remove")?.trigger("click");
    await nextTick();

    expect(onUpdate.mock.calls).toStrictEqual([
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
    const onUpdate = vi.fn<(columns: unknown[]) => void>();
    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorMatrixColumnsEditor, {
      attrs: { "onUpdate:modelValue": onUpdate },
      props: { label: "Columns", modelValue: [often, sometimes] },
    });
    await wrapper.find('button[aria-label="Remove column 1"]').trigger("click");
    await nextTick();

    expect(onUpdate).not.toHaveBeenCalled();

    await getButtonByText(wrapper, "Remove")?.trigger("click");
    await nextTick();

    expect(onUpdate.mock.calls).toStrictEqual([[[sometimes]]]);
  });

  test("declining leaves the row", async () => {
    expect.hasAssertions();

    const onUpdate = vi.fn<(columns: unknown[]) => void>();
    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorMatrixColumnsEditor, {
      attrs: { "onUpdate:modelValue": onUpdate },
      props: { label: "Columns", modelValue: [often] },
    });
    await wrapper.find('button[aria-label="Remove column 1"]').trigger("click");

    expect(getDialogTitle(wrapper)).toBe("Remove column 1?");

    const cancelButton = getButtonByText(wrapper, "Cancel");
    assert.exists(cancelButton);
    await cancelButton.trigger("click");
    await nextTick();

    expect(wrapper.find('button[aria-label="Remove column 1"]').exists()).toBe(true);
    expect(onUpdate).not.toHaveBeenCalled();
  });

  test("a dynamic matrix column's cell type is set, and a choice cell takes its own choices", async () => {
    expect.hasAssertions();

    const onUpdate = vi.fn<(columns: unknown[]) => void>();
    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorMatrixColumnsEditor, {
      attrs: { "onUpdate:modelValue": onUpdate },
      props: {
        label: "Columns",
        modelValue: [{ cellType: SurveyMatrixCellType.Text, choices: [], isRequired: false, name: "often", title: "" }],
      },
    });
    await chooseOption(wrapper, SurveyMatrixCellType.Dropdown);
    await nextTick();

    expect(onUpdate.mock.calls).toStrictEqual([
      [[{ cellType: SurveyMatrixCellType.Dropdown, choices: [], isRequired: false, name: "often", title: "" }]],
    ]);
    expect(wrapper.find('input[placeholder="Value or value|text"]').exists()).toBe(true);
  });
});
