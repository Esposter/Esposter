import type { Monster } from "#shared/models/dungeons/monster/Monster";
import type { State } from "#src/models/dungeons/state/State";
import type { SceneWithPlugins } from "vue-phaserjs";

import { useEnemyActiveMonster } from "#src/composables/dungeons/scene/battle/monster/useEnemyActiveMonster";
import { StateName } from "#src/models/dungeons/state/battle/StateName";
import { getExperienceGain } from "#src/services/dungeons/monster/getExperienceGain";
import { levelUp } from "#src/services/dungeons/monster/levelUp";
import { levelUpWhileReady } from "#src/services/dungeons/monster/levelUpWhileReady";
import { battleStateMachine } from "#src/services/dungeons/scene/battle/battleStateMachine";
import { createPhaserSubscriptions } from "#src/services/phaser/createPhaserSubscriptions";
import { sendPhaserCommand } from "#src/services/phaser/sendPhaserCommand";
import { useBattleDialogStore } from "#src/store/dungeons/battle/dialog";
import { useBattlePlayerStore } from "#src/store/dungeons/battle/player";
import { usePlayerStore } from "#src/store/dungeons/player";
import { useSettingsStore } from "#src/store/dungeons/settings/index";
import { useExperienceBarStore } from "#src/store/dungeons/UI/experienceBar";
import { getResultAsync, noop } from "@esposter/shared";

const { subscribe, unsubscribeAll } = createPhaserSubscriptions();

export const GainExperience: State<typeof StateName.GainExperience> = {
  name: StateName.GainExperience,
  onEnter: async (scene) => {
    const settingsStore = useSettingsStore();
    const { isSkipAnimations: isSettingsSkipAnimations } = storeToRefs(settingsStore);
    const battlePlayerStore = useBattlePlayerStore();
    const { activeMonster } = storeToRefs(battlePlayerStore);
    const enemyActiveMonster = useEnemyActiveMonster(StateName.GainExperience);
    const battleDialogStore = useBattleDialogStore();
    const { showMessages } = battleDialogStore;
    const experienceBarStore = useExperienceBarStore();
    const { isSkipAnimations } = storeToRefs(experienceBarStore);
    const experienceGain = getExperienceGain(
      enemyActiveMonster.value.statistics.baseExperience,
      enemyActiveMonster.value.statistics.level,
    );
    const { experienceToNextLevel } = useExperience(activeMonster);
    const onComplete = async () => {
      await showMessages(scene, [`You gained ${experienceGain} experience.`]);
      await gainExperienceForNonActiveMonsters(scene, experienceGain);
      await battleStateMachine.setState(StateName.Finished);
    };
    // The gain is credited before the threshold is read, so the threshold is the monster as it now stands
    // The gain has reached its next level once nothing is left to it
    activeMonster.value.status.experience += experienceGain;
    if (experienceToNextLevel.value <= 0) {
      // The experience bar is what fires the level-up event, once its fill reaches 100%
      subscribe("levelUp", ({ key, statistics }, onLevelUpComplete) => {
        // The bar's gate opens and the gain completes the same way, whether the message succeeds or fails
        const completeLevelUp = () => {
          onLevelUpComplete();
          if (experienceToNextLevel.value > 0) sendPhaserCommand("levelUpComplete");
        };
        // The subscription logs a failure, and the level-up still completes when the message fails
        return getResultAsync(async () => {
          if (isSkipAnimations.value || isSettingsSkipAnimations.value) levelUpWhileReady(activeMonster.value);
          else levelUp(activeMonster.value);

          await showMessages(scene, [`${key} leveled up to ${statistics.level}!`]);
          completeLevelUp();
        }).match(noop, (error) => {
          console.error(error);
          completeLevelUp();
        });
      });
      subscribe("levelUpComplete", () => {
        // The level-up is over, so neither listener has anything left to hear
        unsubscribeAll();
        return onComplete();
      });
    } else await onComplete();
  },
  // A state left before its level-up finished would otherwise leave both listeners for the next battle's level-up
  onExit: () => {
    unsubscribeAll();
  },
};

const gainExperienceForNonActiveMonsters = async (scene: SceneWithPlugins, experienceGain: number) => {
  const playerStore = usePlayerStore();
  const { player } = storeToRefs(playerStore);
  const battlePlayerStore = useBattlePlayerStore();
  const { activeMonster } = storeToRefs(battlePlayerStore);
  const battleDialogStore = useBattleDialogStore();
  const { showMessages } = battleDialogStore;
  const leveledUpNonActiveMonsters: Monster[] = [];

  for (const nonActiveMonster of player.value.monsters.filter(({ id }) => id !== activeMonster.value.id)) {
    nonActiveMonster.status.experience += experienceGain;
    if (levelUpWhileReady(nonActiveMonster)) leveledUpNonActiveMonsters.push(nonActiveMonster);
  }

  if (leveledUpNonActiveMonsters.length > 0)
    await showMessages(
      scene,
      leveledUpNonActiveMonsters.map(({ key, statistics }) => `${key} leveled up to ${statistics.level}!`),
    );
};
