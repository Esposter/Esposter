// @vitest-environment happy-dom
import UiButton from "#src/components/Ui/Button.vue";
import { BENCHMARK_RUN_OPTIONS } from "@esposter/shared-node/bench";
import { describe, test } from "vitest";
import { createApp, defineComponent, h, nextTick, ref, vaporInteropPlugin } from "vue";

describe("uiButton", () => {
  // A list of this many buttons, the list the render gate reads
  const BUTTON_COUNT = 1000;
  const ITERATIONS = 20;

  // Each run mounts its own list in a fresh element and unmounts it, so no run reads another's buttons. The list is drawn
  // the way the app draws its components inside a virtual-DOM page: a virtual-DOM host, through the interop plugin
  const mountButtons = async (isReversed: boolean) => {
    const labels = ref(Array.from({ length: BUTTON_COUNT }, (_, index) => String(index)));
    const element = window.document.createElement("div");
    const app = createApp(
      defineComponent({
        render: () =>
          h(
            "div",
            labels.value.map((label) => h(UiButton, { key: label }, () => label)),
          ),
      }),
    );
    app.use(vaporInteropPlugin);
    app.mount(element);
    if (isReversed) {
      labels.value = labels.value.toReversed();
      await nextTick();
    }
    app.unmount();
  };

  test("a list of 1,000 buttons", async ({ bench }) => {
    await bench.compare(
      bench("mount 1,000 buttons", async () => {
        await mountButtons(false);
      }),
      bench("mount 1,000 buttons, then reverse them", async () => {
        await mountButtons(true);
      }),
      { ...BENCHMARK_RUN_OPTIONS, iterations: ITERATIONS },
    );
  });
});
