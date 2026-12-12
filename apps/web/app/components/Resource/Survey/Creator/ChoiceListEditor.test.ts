// @vitest-environment nuxt
import type { SurveyChoice } from "vue-survey-engine-headless";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceSurveyCreatorChoiceListEditor from "#src/components/Resource/Survey/Creator/ChoiceListEditor.vue";
import { getButtonByText } from "#src/components/Resource/Survey/Creator/getButtonByText.test";
import UiConfirmDialog from "#src/components/Ui/ConfirmDialog.vue";
import { submitForm } from "#src/components/Ui/driveFields.test";
import UiTextField from "#src/components/Ui/TextField.vue";
import { assert, describe, expect, test, vi } from "vitest";

describe("resourceSurveyCreatorChoiceListEditor", () => {
  const red = { text: "Red", value: "red" };
  const blue = { text: "Blue", value: "blue" };
  const green = { text: "", value: "green" };

  test("an added choice is written, and moving it up one place is a second write", async () => {
    expect.hasAssertions();

    const onUpdateModelValue = vi.fn<(choices: SurveyChoice[]) => void>();
    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorChoiceListEditor, {
      attrs: { "onUpdate:modelValue": onUpdateModelValue },
      props: { label: "Choices", modelValue: [red, blue] },
    });
    await wrapper.find('input[placeholder="Value or value|text"]').setValue("green");
    await submitForm(wrapper);
    await nextTick();
    await wrapper.findAll('[role="group"]')[2]?.trigger("keydown", { altKey: true, key: "ArrowUp" });
    await nextTick();

    expect(onUpdateModelValue.mock.calls).toStrictEqual([[[red, blue, green]], [[red, green, blue]]]);
  });

  test("a repeated value is flagged on its row and the list is not written", async () => {
    expect.hasAssertions();

    const onUpdateModelValue = vi.fn<(choices: SurveyChoice[]) => void>();
    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorChoiceListEditor, {
      attrs: { "onUpdate:modelValue": onUpdateModelValue },
      props: { label: "Choices", modelValue: [red] },
    });
    await wrapper.find('input[placeholder="Value or value|text"]').setValue("red");
    await submitForm(wrapper);
    await nextTick();

    expect(wrapper.get('[role="alert"]').text()).toBe("Choice values must be unique");
    expect(onUpdateModelValue).not.toHaveBeenCalled();
  });

  test("lines pasted into the add field become a row each", async () => {
    expect.hasAssertions();

    const onUpdateModelValue = vi.fn<(choices: SurveyChoice[]) => void>();
    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorChoiceListEditor, {
      attrs: { "onUpdate:modelValue": onUpdateModelValue },
      props: { label: "Choices", modelValue: [] },
    });
    const paste = new Event("paste", { bubbles: true, cancelable: true });
    Object.defineProperty(paste, "clipboardData", { value: { getData: () => "green\nyellow|Yellow" } });
    wrapper.find('input[placeholder="Value or value|text"]').element.dispatchEvent(paste);
    await nextTick();

    expect(paste.defaultPrevented).toBe(true);
    expect(onUpdateModelValue.mock.calls).toStrictEqual([[[green, { text: "Yellow", value: "yellow" }]]]);
  });

  test("removing a row asks first, and removes it once confirmed", async () => {
    expect.hasAssertions();

    const onUpdateModelValue = vi.fn<(choices: SurveyChoice[]) => void>();
    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorChoiceListEditor, {
      attrs: { "onUpdate:modelValue": onUpdateModelValue },
      props: { label: "Choices", modelValue: [red, blue] },
    });
    await wrapper.find('button[aria-label="Remove choice 1"]').trigger("click");
    await nextTick();

    expect(onUpdateModelValue).not.toHaveBeenCalled();

    await getButtonByText(wrapper, "Remove")?.trigger("click");
    await nextTick();

    expect(onUpdateModelValue.mock.calls).toStrictEqual([[[blue]]]);
  });

  test("declining leaves the row", async () => {
    expect.hasAssertions();

    const onUpdateModelValue = vi.fn<(choices: SurveyChoice[]) => void>();
    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorChoiceListEditor, {
      attrs: { "onUpdate:modelValue": onUpdateModelValue },
      props: { label: "Choices", modelValue: [red, blue] },
    });
    await wrapper.find('button[aria-label="Remove choice 1"]').trigger("click");

    expect(wrapper.findComponent(UiConfirmDialog).props("title")).toBe("Remove choice 1?");

    const cancelButton = getButtonByText(wrapper, "Cancel");
    assert.exists(cancelButton);
    await cancelButton.trigger("click");
    await nextTick();

    expect(wrapper.find('button[aria-label="Remove choice 1"]').exists()).toBe(true);
    expect(onUpdateModelValue).not.toHaveBeenCalled();
  });

  test("an edited value that is refused stays in its field, unwritten", async () => {
    expect.hasAssertions();

    const onUpdateModelValue = vi.fn<(choices: SurveyChoice[]) => void>();
    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorChoiceListEditor, {
      attrs: { "onUpdate:modelValue": onUpdateModelValue },
      props: { label: "Choices", modelValue: [red] },
    });
    await wrapper.findAllComponents(UiTextField)[0]?.get("input").setValue("");
    await nextTick();

    expect(wrapper.get('[role="alert"]').text()).toBe("A choice needs a value");
    expect(onUpdateModelValue).not.toHaveBeenCalled();
  });

  test("an outside change that removes the row a removal asks about closes its confirm", async () => {
    expect.hasAssertions();

    const onUpdateModelValue = vi.fn<(choices: SurveyChoice[]) => void>();
    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorChoiceListEditor, {
      attrs: { "onUpdate:modelValue": onUpdateModelValue },
      props: { label: "Choices", modelValue: [red, blue, green] },
    });
    await wrapper.find('button[aria-label="Remove choice 2"]').trigger("click");

    expect(wrapper.findComponent(UiConfirmDialog).exists()).toBe(true);

    await wrapper.setProps({ modelValue: [red, green] });

    expect(wrapper.findComponent(UiConfirmDialog).exists()).toBe(false);
    expect(onUpdateModelValue).not.toHaveBeenCalled();
  });

  test("an outside change that inserts a row above the one a removal asks about renumbers the confirm's title", async () => {
    expect.hasAssertions();

    const pink = { text: "", value: "pink" };
    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorChoiceListEditor, {
      props: { label: "Choices", modelValue: [red, blue, green] },
    });
    await wrapper.find('button[aria-label="Remove choice 2"]').trigger("click");

    expect(wrapper.findComponent(UiConfirmDialog).props("title")).toBe("Remove choice 2?");

    await wrapper.setProps({ modelValue: [pink, red, blue, green] });

    expect(wrapper.findComponent(UiConfirmDialog).props("title")).toBe("Remove choice 3?");
  });
});
