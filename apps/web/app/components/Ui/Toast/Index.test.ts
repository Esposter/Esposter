// @vitest-environment happy-dom
import { mountInHost } from "#shared/test/mountInHost.test";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import UiToast from "#src/components/Ui/Toast/Index.vue";
import { UiStyles } from "#src/models/ui/UiStyle";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

describe("uiToast", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const durationMs = 1;

    beforeEach(() => {
      vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    test("announces an error at once and anything else politely through its stack", () => {
      expect.hasAssertions();

      const errorToast = mountInHost(UiToast, { props: { status: "error" } });
      const successToast = mountInHost(UiToast, { props: { status: "success" } });

      expect(errorToast.get(".toast").attributes("role")).toBe("alert");
      expect(successToast.get(".toast").attributes("role")).toBeUndefined();
    });

    test("closes itself once its time is up, but not while the pointer is over it", async () => {
      expect.hasAssertions();

      const onClose = vi.fn<() => void>();
      const component = mountInHost(UiToast, { props: { durationMs, onClose, status: "success" } });
      await component.get(".toast").trigger("pointerenter");
      vi.advanceTimersByTime(durationMs);

      expect(onClose).not.toHaveBeenCalled();

      await component.get(".toast").trigger("pointerleave");
      vi.advanceTimersByTime(durationMs);

      expect(onClose).toHaveBeenCalledExactlyOnceWith();
    });

    test("stays while focus is inside it after the pointer leaves", async () => {
      expect.hasAssertions();

      const onClose = vi.fn<() => void>();
      const component = mountInHost(UiToast, { props: { durationMs, onClose, status: "success" } });
      await component.get(".toast").trigger("focusin");
      await component.get(".toast").trigger("pointerenter");
      await component.get(".toast").trigger("pointerleave");
      vi.advanceTimersByTime(durationMs);

      expect(onClose).not.toHaveBeenCalled();

      await component.get(".toast").trigger("focusout");
      vi.advanceTimersByTime(durationMs);

      expect(onClose).toHaveBeenCalledExactlyOnceWith();
    });

    test("offers a labelled dismissal only when it is dismissible", async () => {
      expect.hasAssertions();

      const onClose = vi.fn<() => void>();
      const component = mountInHost(UiToast, { props: { onClose, status: "success" } });

      expect(component.find('[aria-label="Dismiss"]').exists()).toBe(false);

      await component.setProps({ isDismissible: true });
      await component.get('[aria-label="Dismiss"]').trigger("click");

      expect(onClose).toHaveBeenCalledExactlyOnceWith();
    });
  });
});
