import type { Monster } from "#shared/models/dungeons/monster/Monster";
import type { SceneWithPlugins } from "vue-phaserjs";

import { getLevelUpMessage } from "#src/services/dungeons/monster/getLevelUpMessage";
import { levelUpWhileReady } from "#src/services/dungeons/monster/levelUpWhileReady";
import { useBattleDialogStore } from "#src/store/dungeons/battle/dialog";
import { useBattlePlayerStore } from "#src/store/dungeons/battle/player";
import { usePlayerStore } from "#src/store/dungeons/player";

export const gainExperienceForNonActiveMonsters = async (scene: SceneWithPlugins, experienceGain: number) => {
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
      leveledUpNonActiveMonsters.map((monster) => getLevelUpMessage(monster)),
    );
};
