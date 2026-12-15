import type { PostPipeline } from "genshin-engine";

import { useSceneReady } from "#src/composables/world/windrise/useSceneReady";
import { flushReads } from "#src/services/shared/flushReads.test";
import { describe, expect, test, vi } from "vitest";
import { effectScope, ref, shallowRef } from "vue";

describe(useSceneReady, () => {
  test("a world left while its view compiles is never ready", async () => {
    expect.hasAssertions();

    const compile = Promise.withResolvers<void>();
    const onReady = vi.fn<() => void>();
    const scope = effectScope();
    const settleTerrain = scope.run(() =>
      useSceneReady({
        advance: () => undefined,
        checkIsPaused: () => false,
        isRegionDataSettled: ref(true),
        onReady,
        postPipeline: shallowRef({ compileAsync: () => compile.promise } as unknown as PostPipeline),
      }),
    );
    settleTerrain?.();
    await flushReads();
    scope.stop();
    compile.resolve();
    await flushReads();

    expect(onReady).not.toHaveBeenCalled();
  });
});
