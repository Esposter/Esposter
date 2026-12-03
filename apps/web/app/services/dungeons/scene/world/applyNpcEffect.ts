import type { Effect } from "#src/models/dungeons/npc/effect/Effect";
import type { Npc } from "#src/models/dungeons/scene/world/Npc";
import type { SceneWithPlugins } from "vue-phaserjs";

import { EffectType } from "#src/models/dungeons/npc/effect/EffectType";
import { DialogMessage } from "#src/models/dungeons/UI/dialog/DialogMessage";
import { getEffectCompleteEventKey } from "#src/services/dungeons/scene/world/getEffectCompleteEventKey";
import { notifyPhaser } from "#src/services/phaser/notifyPhaser";
import { useWorldDialogStore } from "#src/store/dungeons/world/dialog";
import { useWorldPlayerStore } from "#src/store/dungeons/world/player";
import { exhaustiveGuard, getResultAsync, noop } from "@esposter/shared";
import { Cameras } from "phaser";
import { sleepScene, useCameraStore } from "vue-phaserjs";

export const applyNpcEffect = async (scene: SceneWithPlugins, npc: Npc, effect: Effect | undefined) => {
  if (!effect) return;

  const onComplete = () => {
    notifyPhaser(getEffectCompleteEventKey(npc.name));
  };

  switch (effect.type) {
    case EffectType.Heal: {
      const worldPlayerStore = useWorldPlayerStore();
      const { healParty } = worldPlayerStore;
      healParty();
      break;
    }
    case EffectType.Message: {
      const worldDialogStore = useWorldDialogStore();
      const { showMessages } = worldDialogStore;
      await showMessages(
        scene,
        effect.messages.map((text) => new DialogMessage({ text, title: npc.name })),
      );
      onComplete();
      return;
    }
    case EffectType.SceneFade: {
      const cameraStore = useCameraStore();
      const { fadeIn, fadeOut } = cameraStore;
      const fadeDurationMs = Temporal.Duration.from({ seconds: 1 }).total("milliseconds");
      fadeOut(scene, fadeDurationMs);
      scene.cameras.main.once(Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () =>
        getResultAsync(async () => {
          await sleepScene(scene, fadeDurationMs);
          fadeIn(scene, fadeDurationMs);
          scene.cameras.main.once(Cameras.Scene2D.Events.FADE_IN_COMPLETE, () => {
            onComplete();
          });
        }).match(noop, console.error),
      );
      return;
    }
    case EffectType.Battle:
    case EffectType.Item:
    case EffectType.Trade:
      break;
    default:
      exhaustiveGuard(effect);
  }

  onComplete();
};
