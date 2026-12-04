/* oxlint-disable vitest/prefer-import-in-mock -- runtime: a partial fake: the input store lives in a package that loads
   Phaser, which cannot initialise under the test environment, and only its active flag is read */
import type { AInputResolver } from "#src/models/resolvers/dungeons/AInputResolver";

import { useResolveInput } from "#src/composables/dungeons/scene/useResolveInput";
import { createSceneWithPlugins } from "#src/services/phaser/createSceneWithPlugins.test";
import { useControlsStore } from "#src/store/dungeons/controls";
import { noop } from "@esposter/shared";
import { Direction } from "grid-engine-headless";
import { createPinia, setActivePinia, storeToRefs } from "pinia";
import { beforeEach, describe, expect, test, vi } from "vitest";

const { isInputActive } = await vi.hoisted(async () => {
  const { ref } = await import("vue");
  return { isInputActive: ref(true) };
});

vi.mock("vue-phaserjs", () => ({ useInputStore: () => ({ isInputActive }) }));

describe(useResolveInput, () => {
  const scene = createSceneWithPlugins();

  beforeEach(() => {
    setActivePinia(createPinia());
    isInputActive.value = true;
  });

  test("a resolver after one that paused input does not act on the input read before the pause", async () => {
    expect.hasAssertions();

    const controlsStore = useControlsStore();
    const { controls } = storeToRefs(controlsStore);
    controls.value = { getInput: () => Direction.Down, resetInput: noop, setInput: noop };
    const pausingResolver: AInputResolver = {
      handleInput: () => {
        isInputActive.value = false;
        return false;
      },
    };
    const handleInput = vi.fn<AInputResolver["handleInput"]>(() => true);

    await useResolveInput([pausingResolver, { handleInput }])(scene);

    expect(handleInput).not.toHaveBeenCalled();
  });

  test("a frame that read input already paused still offers it to every resolver", async () => {
    expect.hasAssertions();

    const controlsStore = useControlsStore();
    const { controls } = storeToRefs(controlsStore);
    controls.value = { getInput: () => Direction.None, resetInput: noop, setInput: noop };
    isInputActive.value = false;
    const firstHandleInput = vi.fn<AInputResolver["handleInput"]>(() => false);
    const lastHandleInput = vi.fn<AInputResolver["handleInput"]>(() => false);

    await useResolveInput([{ handleInput: firstHandleInput }, { handleInput: lastHandleInput }])(scene);

    expect(firstHandleInput).toHaveBeenCalledTimes(1);
    expect(lastHandleInput).toHaveBeenCalledTimes(1);
  });
});
