// @vitest-environment happy-dom
import { DEFAULT_UI_STYLE } from "#configuration/constants";
import { mountInHost } from "#shared/test/mountInHost.test";
import StyledEditFormDialog from "#src/components/Styled/EditFormDialog/Index.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { DIALOG_CLOSE_DURATION_MS } from "#src/services/ui/constants";
import { noop } from "@esposter/shared";
import { flushPromises } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { z } from "zod";

describe("styledEditFormDialog", () => {
  setupUiStyle(DEFAULT_UI_STYLE);

  const name = "a";
  // Raw, as a prop hands it over: the mount would otherwise proxy it deeply, which a schema does not survive
  const schema = markRaw(z.object({ name: z.string() }));
  const mountDialog = (isDirty: boolean) => {
    const onClose = vi.fn<() => void>();
    const onUpdateModelValue = vi.fn<(isOpen: boolean) => void>();
    const component = mountInHost(StyledEditFormDialog, {
      attachTo: document.body,
      props: {
        editedItem: { name },
        isDirty,
        isEditFormValid: true,
        isSavable: isDirty,
        itemType: name,
        modelValue: true,
        name,
        onClose,
        // The parent answers the update as a v-model does, so the dialog closes as it does under a bare mount
        "onUpdate:modelValue": async (value: boolean) => {
          onUpdateModelValue(value);
          await component.setProps({ modelValue: value });
        },
        save: noop,
        schema,
        title: name,
      },
    });

    return { component, onClose, onUpdateModelValue };
  };

  beforeEach(() => {
    setActivePinia(createPinia());
    // The close waits out the dialog's leave on a timer, and Vue's own scheduler and `flushPromises` run on the others
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // The editor's close is the library title bar's, so the editor is what answers it
  test.each([
    { description: "asks first while there are unsaved changes", isDirty: true, openDialogCount: 2, updates: [] },
    { description: "closes when there is nothing to lose", isDirty: false, openDialogCount: 0, updates: [[false]] },
  ])("$description", async ({ isDirty, openDialogCount, updates }) => {
    expect.hasAssertions();

    const { component, onUpdateModelValue } = mountDialog(isDirty);
    await flushPromises();
    await component.get('[aria-label="Close"]').trigger("click");
    await flushPromises();
    const openDialogs = component.findAll<HTMLDialogElement>("dialog").filter(({ element }) => element.open);

    expect(onUpdateModelValue.mock.calls).toStrictEqual(updates);
    expect(openDialogs).toHaveLength(openDialogCount);
  });

  // A close resets the item once the dialog has left, so a reopen inside the leave would otherwise lose it
  test("a reopen inside the close does not emit close", async () => {
    expect.hasAssertions();

    const { component, onClose } = mountDialog(false);
    await flushPromises();
    await component.setProps({ modelValue: false });
    await component.setProps({ modelValue: true });
    vi.advanceTimersByTime(DIALOG_CLOSE_DURATION_MS);

    expect(onClose).not.toHaveBeenCalled();
  });
});
