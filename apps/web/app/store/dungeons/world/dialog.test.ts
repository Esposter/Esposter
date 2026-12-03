/* oxlint-disable vitest/prefer-import-in-mock -- runtime: a partial fake: the typed module would load Phaser and its
   full store type; Phaser cannot initialise under the test environment, and no test reads its values */
import type { SceneWithPlugins } from "vue-phaserjs";

import { DialogMessage } from "#src/models/dungeons/UI/dialog/DialogMessage";
import { useWorldDialogStore } from "#src/store/dungeons/world/dialog";
import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock("#src/services/dungeons/dialog/animateDialogMessage", () => ({
  animateDialogMessage: () => Promise.reject(new Error("the text could not be typed")),
}));

describe(useWorldDialogStore, () => {
  const scene = { cameras: { main: { worldView: { bottom: 576, x: 0 } } } } as unknown as SceneWithPlugins;

  beforeEach(() => {
    setActivePinia(createPinia());
  });

  test("a message that fails to show leaves the dialog closed and logs the failure", async () => {
    expect.hasAssertions();

    const consoleError = vi.spyOn(console, "error").mockReturnValue(undefined);
    const worldDialogStore = useWorldDialogStore();
    const { showMessages } = worldDialogStore;
    const { isDialogVisible } = storeToRefs(worldDialogStore);
    await showMessages(scene, [new DialogMessage({ text: "Hello" })]);

    expect(isDialogVisible.value).toBe(false);
    expect(consoleError).toHaveBeenCalledTimes(1);
  });
});
