// @vitest-environment happy-dom
import { mountInHost } from "#shared/test/mountInHost.test";
import UiAsyncBody from "#src/components/Ui/AsyncBody.vue";
import UiEmptyState from "#src/components/Ui/EmptyState.vue";
import UiErrorState from "#src/components/Ui/ErrorState.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { UiStyles } from "#src/models/ui/UiStyle";
import { describe, expect, test, vi } from "vitest";

describe("uiAsyncBody", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const content = "a";
    const empty = "b";
    const loading = "c";
    const emptyState = { description: "", meaning: UiIconMeaning.Tag, title: "d" };
    const slots = { default: () => h("p", content), empty: () => h("p", empty), loading: () => h("p", loading) };

    test("a pending read draws the loading slot", () => {
      expect.hasAssertions();

      const component = mountInHost(UiAsyncBody, { props: { error: "", isPending: true }, slots });

      expect(component.text()).toBe(loading);
    });

    test("a failed read draws the error slot with a retry", async () => {
      expect.hasAssertions();

      const onRetry = vi.fn<() => void>();
      const component = mountInHost(UiAsyncBody, { props: { error: " ", onRetry }, slots });

      expect(component.findComponent(UiErrorState).exists()).toBe(true);

      await component.get("button").trigger("click");

      expect(onRetry).toHaveBeenCalledExactlyOnceWith();
    });

    test("a failed read draws the error slot over a pending flag", () => {
      expect.hasAssertions();

      const component = mountInHost(UiAsyncBody, { props: { error: " ", isPending: true }, slots });

      expect(component.findComponent(UiErrorState).exists()).toBe(true);
    });

    test("an empty read draws the empty slot", () => {
      expect.hasAssertions();

      const component = mountInHost(UiAsyncBody, { props: { emptyState, error: "", isEmpty: true }, slots });

      expect(component.text()).toBe(empty);
    });

    test("an empty read draws the empty state when no empty slot is given", () => {
      expect.hasAssertions();

      const component = mountInHost(UiAsyncBody, {
        props: { emptyState, error: "", isEmpty: true },
        slots: { default: slots.default, loading: slots.loading },
      });

      expect(component.findComponent(UiEmptyState).props("title")).toBe(emptyState.title);
    });

    test("a read that holds rows draws its content", () => {
      expect.hasAssertions();

      const component = mountInHost(UiAsyncBody, { props: { error: "" }, slots });

      expect(component.text()).toBe(content);
    });
  });
});
