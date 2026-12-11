// @vitest-environment happy-dom
import Rows from "#src/components/Character/AttributeList/Rows/Index.vue";
import { BENCHMARK_RUN_OPTIONS } from "@esposter/shared-node/bench";
import { describe, test } from "vitest";
import { createApp, defineComponent, h, nextTick, ref, vaporInteropPlugin } from "vue";

// The render benchmark the Vapor migration design names for genshin-world: a list of this many rows
const ROW_COUNT = 1000;
const ITERATIONS = 20;
// Built once, outside the timed runs: the rows are read-only, so every run passes the same list
const rows = Array.from({ length: ROW_COUNT }, (_value, index) => ({ label: `row ${index}`, value: "" }));

// Each timed run mounts its own list in a fresh element, reverses it when asked, and unmounts it, so no run reads
// Another's rows. The list is drawn the way the visual suite draws a component: inside a virtual-DOM element, through
// The interop plugin
const mountRows = async (isReversed: boolean) => {
  const attributeRows = ref(rows);
  const element = window.document.createElement("div");
  const app = createApp(
    defineComponent({
      render: () => h("div", { style: { display: "contents" } }, [h(Rows, { rows: attributeRows.value })]),
    }),
  );
  app.use(vaporInteropPlugin);
  app.mount(element);
  if (isReversed) {
    attributeRows.value = attributeRows.value.toReversed();
    await nextTick();
  }
  app.unmount();
};

describe("attributeRows", () => {
  test("a list of 1,000 rows", async ({ bench }) => {
    await bench.compare(
      bench("mount 1,000 rows", async () => {
        await mountRows(false);
      }),
      bench("mount 1,000 rows, then reverse them", async () => {
        await mountRows(true);
      }),
      { ...BENCHMARK_RUN_OPTIONS, iterations: ITERATIONS },
    );
  });
});
