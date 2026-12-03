import type { DialogMessage } from "#src/models/dungeons/UI/dialog/DialogMessage";
import type { Position } from "grid-engine-headless";
import type { SceneWithPlugins } from "vue-phaserjs";

import { DialogTarget } from "#src/models/dungeons/UI/dialog/DialogTarget";
import { DIALOG_HEIGHT, DIALOG_PADDING, DIALOG_WIDTH } from "#src/services/dungeons/scene/world/constants";
import { useDialogStore } from "#src/store/dungeons/dialog";

export const useWorldDialogStore = defineStore("dungeons/world/dialog", () => {
  const dialogStore = useDialogStore();
  const { updateQueuedMessagesAndShowMessage } = dialogStore;
  const isDialogVisible = ref(false);
  const dialogPosition = ref<Position>();
  const { dialogMessage } = useDialogMessage();
  const showMessages = async (scene: SceneWithPlugins, messages: DialogMessage[]) => {
    // The store that shows the messages is the one that says the dialog is up, so no listener has to be mounted for it
    // To appear. The dialog sits at the bottom of what the camera sees as the messages begin
    const { bottom, x } = scene.cameras.main.worldView;
    dialogPosition.value = { x: x + DIALOG_PADDING, y: bottom - DIALOG_HEIGHT - DIALOG_PADDING / 4 };
    isDialogVisible.value = true;
    await updateQueuedMessagesAndShowMessage(
      scene,
      new DialogTarget({ inputPromptCursorX: DIALOG_WIDTH - 16, message: dialogMessage }),
      messages,
    );
    isDialogVisible.value = false;
  };
  return { dialogMessage, dialogPosition, isDialogVisible, showMessages };
});
