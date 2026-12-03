import type { SceneWithPlugins } from "vue-phaserjs";

import { ActivePanel } from "#src/models/dungeons/scene/battle/menu/ActivePanel";
import { DialogMessage } from "#src/models/dungeons/UI/dialog/DialogMessage";
import { showMessageNoInputRequired as baseShowMessageNoInputRequired } from "#src/services/dungeons/dialog/showMessageNoInputRequired";
import { useBattleSceneStore } from "#src/store/dungeons/battle/scene";
import { useDialogStore } from "#src/store/dungeons/dialog";

export const useBattleDialogStore = defineStore("dungeons/battle/dialog", () => {
  const dialogStore = useDialogStore();
  const { updateQueuedMessagesAndShowMessage } = dialogStore;
  const battleSceneStore = useBattleSceneStore();
  const battleDialogTarget = useBattleDialogTarget();
  // The store that shows a message is the one that brings the info panel up for it, so no listener has to be mounted
  // For the panel to appear
  const showMessages = (scene: SceneWithPlugins, messages: string[]) => {
    battleSceneStore.activePanel = ActivePanel.Info;
    return updateQueuedMessagesAndShowMessage(
      scene,
      battleDialogTarget,
      messages.map((text) => new DialogMessage({ text })),
    );
  };
  const showMessageNoInputRequired = (scene: SceneWithPlugins, message: string) => {
    battleSceneStore.activePanel = ActivePanel.Info;
    return baseShowMessageNoInputRequired(scene, battleDialogTarget, new DialogMessage({ text: message }));
  };
  return { showMessageNoInputRequired, showMessages };
});
