// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceSurveyCreatorChoiceListEditor from "#src/components/Resource/Survey/Creator/ChoiceListEditor.vue";
import { getButtonByText } from "#src/components/Resource/Survey/Creator/getButtonByText.test";
import { getDialogTitle } from "#src/components/Ui/getDialogTitle.test";
import { submitForm } from "#src/components/Ui/submitForm.test";
import { assert, describe, expect, test, vi } from "vitest";

// The title the confirm's dialog names itself with
describe("resourceSurveyCreatorChoiceListEditor", () => {
  const red = { text: "Red", value: "red" };
  const blue = { text: "Blue", value: "blue" };
  const green = { text: "", value: "green" };

  test("an added choice is written, and moving it up one place is a second write", async () => {
    expect.hasAssertions();

    const onUpdate = vi.fn<(choices: unknown[]) => void>();
    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorChoiceListEditor, {
      attrs: { "onUpdate:modelValue": onUpdate },
      props: { label: "Choices", modelValue: [red, blue] },
    });
    await wrapper.find('input[placeholder="Value or value|text"]').setValue("green");
    await submitForm(wrapper);
    await nextTick();
    await wrapper.findAll('[role="group"]')[2]?.trigger("keydown", { altKey: true, key: "ArrowUp" });
    await nextTick();

    expect(onUpdate.mock.calls).toStrictEqual([[[red, blue, green]], [[red, green, blue]]]);
  });

  test("a repeated value is flagged on its row and the list is not written", async () => {
    expect.hasAssertions();

    const onUpdate = vi.fn<(choices: unknown[]) => void>();
    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorChoiceListEditor, {
      attrs: { "onUpdate:modelValue": onUpdate },
      props: { label: "Choices", modelValue: [red] },
    });
    await wrapper.find('input[placeholder="Value or value|text"]').setValue("red");
    await submitForm(wrapper);
    await nextTick();

    expect(wrapper.get('[role="alert"]').text()).toBe("Choice values must be unique");
    expect(onUpdate).not.toHaveBeenCalled();
  });

  test("lines pasted into the add field become a row each", async () => {
    expect.hasAssertions();

    const onUpdate = vi.fn<(choices: unknown[]) => void>();
    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorChoiceListEditor, {
      attrs: { "onUpdate:modelValue": onUpdate },
      props: { label: "Choices", modelValue: [] },
    });
    const paste = new Event("paste", { bubbles: true, cancelable: true });
    Object.defineProperty(paste, "clipboardData", { value: { getData: () => "green\nyellow|Yellow" } });
    wrapper.find('input[placeholder="Value or value|text"]').element.dispatchEvent(paste);
    await nextTick();

    expect(paste.defaultPrevented).toBe(true);
    expect(onUpdate.mock.calls).toStrictEqual([[[green, { text: "Yellow", value: "yellow" }]]]);
  });

  test("removing a row asks first, and removes it once confirmed", async () => {
    expect.hasAssertions();

    const onUpdate = vi.fn<(choices: unknown[]) => void>();
    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorChoiceListEditor, {
      attrs: { "onUpdate:modelValue": onUpdate },
      props: { label: "Choices", modelValue: [red, blue] },
    });
    await wrapper.find('button[aria-label="Remove choice 1"]').trigger("click");
    await nextTick();

    expect(onUpdate).not.toHaveBeenCalled();

    await getButtonByText(wrapper, "Remove")?.trigger("click");
    await nextTick();

    expect(onUpdate.mock.calls).toStrictEqual([[[blue]]]);
  });

  test("declining leaves the row", async () => {
    expect.hasAssertions();

    const onUpdate = vi.fn<(choices: unknown[]) => void>();
    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorChoiceListEditor, {
      attrs: { "onUpdate:modelValue": onUpdate },
      props: { label: "Choices", modelValue: [red, blue] },
    });
    await wrapper.find('button[aria-label="Remove choice 1"]').trigger("click");

    expect(getDialogTitle(wrapper)).toBe("Remove choice 1?");

    const cancelButton = getButtonByText(wrapper, "Cancel");
    assert.exists(cancelButton);
    await cancelButton.trigger("click");
    await nextTick();

    expect(wrapper.find('button[aria-label="Remove choice 1"]').exists()).toBe(true);
    expect(onUpdate).not.toHaveBeenCalled();
  });

  test("an edited value that is refused stays in its field, unwritten", async () => {
    expect.hasAssertions();

    const onUpdate = vi.fn<(choices: unknown[]) => void>();
    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorChoiceListEditor, {
      attrs: { "onUpdate:modelValue": onUpdate },
      props: { label: "Choices", modelValue: [red] },
    });
    await wrapper.get('input[placeholder="Value"]').setValue("");
    await nextTick();

    expect(wrapper.get('[role="alert"]').text()).toBe("A choice needs a value");
    expect(onUpdate).not.toHaveBeenCalled();
  });

  test("an outside change that removes the row a removal asks about closes its confirm", async () => {
    expect.hasAssertions();

    const onUpdate = vi.fn<(choices: unknown[]) => void>();
    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorChoiceListEditor, {
      attrs: { "onUpdate:modelValue": onUpdate },
      props: { label: "Choices", modelValue: [red, blue, green] },
    });
    await wrapper.find('button[aria-label="Remove choice 2"]').trigger("click");

    expect(wrapper.find('[role="alertdialog"]').exists()).toBe(true);

    await wrapper.setProps({ modelValue: [red, green] });

    expect(wrapper.find('[role="alertdialog"]').exists()).toBe(false);
    expect(onUpdate).not.toHaveBeenCalled();
  });

  test("an outside change that inserts a row above the one a removal asks about renumbers the confirm's title", async () => {
    expect.hasAssertions();

    const pink = { text: "", value: "pink" };
    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorChoiceListEditor, {
      props: { label: "Choices", modelValue: [red, blue, green] },
    });
    await wrapper.find('button[aria-label="Remove choice 2"]').trigger("click");

    expect(getDialogTitle(wrapper)).toBe("Remove choice 2?");

    await wrapper.setProps({ modelValue: [pink, red, blue, green] });

    expect(getDialogTitle(wrapper)).toBe("Remove choice 3?");
  });
});
