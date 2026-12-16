import { startTestWorldSession } from "#src/store/session/session.fixture";
import { useWorldTablesStore } from "#src/store/session/tables";
import { BENCHMARK_RUN_OPTIONS } from "@esposter/shared-node/bench";
import { describe, expect, test } from "vitest";
import { shallowRef } from "vue";

const READ_COUNT = 1000;
const NAME_TEXT: Readonly<Record<string, string>> = { "1": " " };
const worldSessionStore = startTestWorldSession({ nameText: NAME_TEXT });
const worldTablesStore = useWorldTablesStore();
// What a read is counted by: the length of the string or array it finds, so the compiler keeps each read; the
// Inventory's items are empty, so the third bench adds 0 and only its read is timed
let reads = 0;

// A session's frame reads the context a few times a frame, so the figure is the cost of one thousand reads of the same
// Value held three ways: a ref, a store's getter, which sits on a computed, and a field of a store's ref, which sits
// Behind the store's reactive proxy. A plain constant is left out, since the compiler lifts a read of one out of the
// Loop
describe("a read of the session's context", () => {
  test("read one thousand times", async ({ bench }) => {
    const nameTextRef = shallowRef(NAME_TEXT);
    await bench.compare(
      bench("a ref", () => {
        for (let index = 0; index < READ_COUNT; index++) reads += nameTextRef.value["1"]?.length ?? 0;
      }),
      bench("a store's getter", () => {
        for (let index = 0; index < READ_COUNT; index++) reads += worldTablesStore.nameText["1"]?.length ?? 0;
      }),
      bench("a field of a store's ref", () => {
        for (let index = 0; index < READ_COUNT; index++) reads += worldSessionStore.inventory.items.length;
      }),
      BENCHMARK_RUN_OPTIONS,
    );

    // The counted reads are summed so the compiler keeps each one, and the two that read a name find it
    expect(reads).toBeGreaterThan(0);
  });
});
