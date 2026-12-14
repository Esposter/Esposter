// @vitest-environment happy-dom
import type { WishHistoryCell } from "#src/models/WishHistoryCell";

import History from "#src/components/Wish/History/Index.vue";
import { BENCHMARK_RUN_OPTIONS } from "@esposter/shared-node/bench";
import { describe, test } from "vitest";
import { createApp, defineComponent, h, nextTick, ref, vaporInteropPlugin } from "vue";

// A wish history of this many draws, the list the render gate reads
const DRAW_COUNT = 1000;
const ITERATIONS = 20;
// The draws are input the mount only reads, built once outside the timed runs; the reverse task copies them
const draws: WishHistoryCell[] = Array.from({ length: DRAW_COUNT }, () => ({
  bannerLabel: "",
  name: "",
  rarity: 1,
  time: "",
}));

// Each run mounts the draws in a fresh element and unmounts it. The list is drawn
// The way the visual suite draws a component: inside a virtual-DOM element, through the interop plugin
const mountHistory = async (isReversed: boolean) => {
  const history = ref(draws);
  const element = window.document.createElement("div");
  const app = createApp(
    defineComponent({
      render: () =>
        h("div", { style: { display: "contents" } }, [
          h(History, { closeLabel: "", history: history.value, title: "" }),
        ]),
    }),
  );
  app.use(vaporInteropPlugin);
  app.mount(element);
  if (isReversed) {
    history.value = history.value.toReversed();
    await nextTick();
  }
  app.unmount();
};

describe("wishHistory", () => {
  test("a wish history of 1,000 draws", async ({ bench }) => {
    await bench.compare(
      bench("mount 1,000 draws", async () => {
        await mountHistory(false);
      }),
      bench("mount 1,000 draws, then reverse them", async () => {
        await mountHistory(true);
      }),
      { ...BENCHMARK_RUN_OPTIONS, iterations: ITERATIONS },
    );
  });
});
