/* oxlint-disable vitest/prefer-import-in-mock -- runtime: a partial fake: the typed module would load Phaser and its
   full store type; Phaser cannot initialise under the test environment, and no test reads its values */
import type { SceneWithPlugins } from "vue-phaserjs";

import { DialogMessage } from "#src/models/dungeons/UI/dialog/DialogMessage";
import { DialogTarget } from "#src/models/dungeons/UI/dialog/DialogTarget";
import { PlayerSpecialInput } from "#src/models/dungeons/UI/input/PlayerSpecialInput";
import { useDialogStore } from "#src/store/dungeons/dialog";
import { waitForSynchronizedFunctions } from "@esposter/shared";
import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, test, vi } from "vitest";

const { animateDialogMessage } = vi.hoisted(() => ({ animateDialogMessage: vi.fn<() => Promise<void>>() }));

vi.mock("#src/services/dungeons/dialog/animateDialogMessage", () => ({ animateDialogMessage }));

describe(useDialogStore, () => {
  const scene = {} as unknown as SceneWithPlugins;

  beforeEach(() => {
    setActivePinia(createPinia());
  });

  test("a later message that fails to show still resolves the queue, frees the input and logs the failure", async () => {
    expect.hasAssertions();

    animateDialogMessage
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new Error("the text could not be typed"));
    const consoleError = vi.spyOn(console, "error").mockReturnValue(undefined);
    const dialogStore = useDialogStore();
    const { onPlayerInput, updateQueuedMessagesAndShowMessage } = dialogStore;
    const queue = updateQueuedMessagesAndShowMessage(scene, new DialogTarget(), [
      new DialogMessage({ text: "First" }),
      new DialogMessage({ text: "Second" }),
    ]);
    await waitForSynchronizedFunctions();
    await onPlayerInput(scene, PlayerSpecialInput.Confirm);

    await expect(queue).resolves.toBeUndefined();
    expect(consoleError).toHaveBeenCalledTimes(1);
    await expect(onPlayerInput(scene, PlayerSpecialInput.Confirm)).resolves.toBe(false);
  });
});
