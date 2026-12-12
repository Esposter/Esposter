// @vitest-environment happy-dom
import { mountInHost } from "#shared/test/mountInHost.test";
import UiErrorState from "#src/components/Ui/ErrorState.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { assert, describe, expect, test, vi } from "vitest";

describe("uiErrorState", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    test("announces what went wrong and offers to try again", async () => {
      expect.hasAssertions();

      const error = "a";
      const onRetry = vi.fn<() => void>();
      const component = mountInHost(UiErrorState, { props: { error, onRetry } });
      const alert = component.element.firstElementChild;

      assert.exists(alert);

      expect(alert.getAttribute("role")).toBe("alert");
      expect(component.findAll("p").map((paragraph) => paragraph.text())).toStrictEqual([
        "Something went wrong",
        error,
      ]);

      await component.get("button").trigger("click");

      expect(onRetry).toHaveBeenCalledExactlyOnceWith();
    });
  });
});
