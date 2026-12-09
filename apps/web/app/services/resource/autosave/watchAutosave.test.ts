// @vitest-environment nuxt
import { watchAutosave } from "#src/services/resource/autosave/watchAutosave";
import { RESOURCE_AUTOSAVE_DEBOUNCE_MS } from "#src/services/resource/constants";
import { waitForSynchronizedFunctions } from "@esposter/shared";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { afterEach, describe, expect, test, vi } from "vitest";

// The debounce, its scope cleanup and its resource binding are useAutosaveFunction's, and their matrix lives in that
// File's test; here only the wiring — a nested edit reaches the same cadence
describe(watchAutosave, () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  test("saves a nested edit on the shared cadence", async () => {
    expect.hasAssertions();

    const save = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
    const source = reactive({ configuration: { delimiter: "" } });
    await mountSuspended(
      defineComponent({
        render: () => h("div"),
        setup: () => {
          watchAutosave(source, save);
        },
      }),
    );
    vi.useFakeTimers();
    source.configuration.delimiter = " ";
    await nextTick();
    vi.advanceTimersByTime(RESOURCE_AUTOSAVE_DEBOUNCE_MS);
    await waitForSynchronizedFunctions();

    expect(save).toHaveBeenCalledExactlyOnceWith();
  });
});
