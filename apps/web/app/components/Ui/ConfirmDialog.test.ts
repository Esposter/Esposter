// @vitest-environment happy-dom
import type { VueWrapper } from "@vue/test-utils";

import { mountInHost } from "#shared/test/mountInHost.test";
import UiConfirmDialog from "#src/components/Ui/ConfirmDialog.vue";
import { getDialogSizeClasses } from "#src/components/Ui/getDialogSizeClasses.test";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { AwaitedReason } from "#src/models/shared/AwaitedReason";
import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { UiDialogSize } from "#src/models/ui/UiDialogSize";
import { UiStyles } from "#src/models/ui/UiStyle";
import { UiDialogSizeClassMap } from "#src/services/ui/UiDialogSizeClassMap";
import { noop } from "@esposter/shared";
import { flushPromises } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, test, vi } from "vitest";

// Its label shares the button with the spinner while it is pending, so the button is found by its variant
const getConfirmButton = (component: VueWrapper) =>
  component.get<HTMLButtonElement>(`button[data-variant="${UiButtonVariant.Danger}"]`);

describe("uiConfirmDialog", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const confirmLabel = "a";
    const title = "a";
    const mountDialog = async (props: Partial<InstanceType<typeof UiConfirmDialog>["$props"]> = {}) => {
      const component = mountInHost(UiConfirmDialog, {
        attachTo: document.body,
        props: { confirm: noop, confirmLabel, modelValue: true, title, ...props },
      });
      await flushPromises();
      return component;
    };
    // An answer the test settles by hand, so what the dialog shows while it is out can be read
    const mountAnswering = async (props: Partial<InstanceType<typeof UiConfirmDialog>["$props"]> = {}) => {
      const { promise, resolve } = Promise.withResolvers<boolean | undefined>();
      const confirm = vi.fn<() => Promise<boolean | undefined>>(() => promise);
      const component = await mountDialog({ confirm, ...props });
      await getConfirmButton(component).trigger("click");
      return { component, confirm, resolve };
    };

    test("is an alert dialog that opens onto Cancel", async () => {
      expect.hasAssertions();

      const component = await mountDialog();

      expect(component.get("dialog").attributes("role")).toBe("alertdialog");
      // The browser's dialog focusing steps take the autofocus element, which happy-dom does not run
      expect(component.get("button[autofocus]").text()).toBe("Cancel");
    });

    test.each([
      { description: "Medium when no size is given", expected: UiDialogSize.Medium, props: {} },
      { description: "the size it is given", expected: UiDialogSize.Large, props: { size: UiDialogSize.Large } },
    ])("a named size sets the width, $description", async ({ expected, props }) => {
      expect.hasAssertions();

      const component = await mountDialog(props);
      const dialogClasses = component.get("dialog").classes();

      expect(getDialogSizeClasses(dialogClasses)).toStrictEqual([UiDialogSizeClassMap[expected]]);
    });

    test("the dialog stays locked while the delete is pending", async () => {
      expect.hasAssertions();

      const onUpdate = vi.fn<(modelValue: boolean) => void>();
      const { component, resolve } = await mountAnswering({
        awaitedBecause: AwaitedReason.ServerDecidedOutcome,
        "onUpdate:modelValue": onUpdate,
      });

      expect(getConfirmButton(component).attributes("disabled")).toBe("");

      resolve(undefined);
      await flushPromises();

      expect(onUpdate).toHaveBeenCalledExactlyOnceWith(false);
    });

    test("an optimistic delete closes as soon as it is confirmed", async () => {
      expect.hasAssertions();

      const onUpdate = vi.fn<(modelValue: boolean) => void>();
      const { confirm } = await mountAnswering({ "onUpdate:modelValue": onUpdate });

      expect(confirm).toHaveBeenCalledExactlyOnceWith();
      expect(onUpdate).toHaveBeenCalledExactlyOnceWith(false);
    });

    test("sends one optimistic answer however many times it is pressed", async () => {
      expect.hasAssertions();

      const confirm = vi.fn<() => void>(noop);
      const component = await mountDialog({ confirm });
      // Two presses before the dialog re-renders, as a double click lands inside its close transition
      const confirmButton = getConfirmButton(component).element;
      confirmButton.click();
      confirmButton.click();

      expect(confirm).toHaveBeenCalledExactlyOnceWith();
    });

    test("holds a guarded answer until the name is typed", async () => {
      expect.hasAssertions();

      const confirmName = "a";
      const component = await mountDialog({ confirmName });

      expect(getConfirmButton(component).attributes("disabled")).toBe("");

      await component.get("input").setValue(confirmName);

      expect(getConfirmButton(component).attributes("disabled")).toBeUndefined();
    });

    test("a refused or failed delete leaves the dialog open to try again", async () => {
      expect.hasAssertions();

      const onUpdate = vi.fn<(modelValue: boolean) => void>();
      const { component, resolve } = await mountAnswering({
        awaitedBecause: AwaitedReason.ServerDecidedOutcome,
        "onUpdate:modelValue": onUpdate,
      });
      resolve(false);
      await flushPromises();

      expect(onUpdate).not.toHaveBeenCalled();
      expect(getConfirmButton(component).attributes("disabled")).toBeUndefined();
    });
  });
});
