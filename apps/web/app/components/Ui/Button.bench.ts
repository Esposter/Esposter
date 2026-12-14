// @vitest-environment happy-dom
import UiButton from "#src/components/Ui/Button.vue";
import { BENCHMARK_RUN_OPTIONS } from "@esposter/shared-node/bench";
import { describe, test } from "vitest";
import { createApp, vaporInteropPlugin } from "vue";

// A list of this many buttons, the list the render gate reads
const BUTTON_COUNT = 1000;
// The labels every run seeds its list with: read, never written, so built once here rather than inside the timed run
const BUTTON_LABELS = Array.from({ length: BUTTON_COUNT }, (_value, index) => String(index));

// Each run mounts its own list in a fresh element and unmounts it, so no run reads another's buttons.
// The list is drawn the way the app draws its components inside a virtual-DOM page: a virtual-DOM host,
// Through the interop plugin
const mountButtons = async (isReversed: boolean) => {
  const labels = ref(BUTTON_LABELS);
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

describe("uiButton", () => {
  const ITERATIONS = 20;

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
