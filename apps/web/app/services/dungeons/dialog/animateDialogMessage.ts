import type { DialogMessage } from "#src/models/dungeons/UI/dialog/DialogMessage";
import type { DialogTarget } from "#src/models/dungeons/UI/dialog/DialogTarget";
import type { SceneWithPlugins } from "vue-phaserjs";

import { getDialogTargetText } from "#src/services/dungeons/dialog/getDialogTargetText";
import { animateText } from "#src/services/dungeons/text/animateText";

// Shows a message's title and types its text into the dialog, the sequence every message shows whether or not the
// Player confirms it
export const animateDialogMessage = (scene: SceneWithPlugins, target: DialogTarget, message: DialogMessage) => {
  target.message.value.title = message.title;
  return animateText(scene, getDialogTargetText(target), message.text);
};
