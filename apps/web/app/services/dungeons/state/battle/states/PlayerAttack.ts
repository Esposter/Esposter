import type { State } from "#src/models/dungeons/state/State";

import { useEnemyActiveMonster } from "#src/composables/dungeons/scene/battle/monster/useEnemyActiveMonster";
import { StateName } from "#src/models/dungeons/state/battle/StateName";
import { getDamage } from "#src/services/dungeons/monster/getDamage";
import { battleStateMachine } from "#src/services/dungeons/scene/battle/battleStateMachine";
import { takeDamage } from "#src/services/dungeons/scene/battle/takeDamage";
import { useAttackManagerStore } from "#src/store/dungeons/battle/attackManager";
import { useBattleDialogStore } from "#src/store/dungeons/battle/dialog";
import { useBattlePlayerStore } from "#src/store/dungeons/battle/player";
import { useBattleSceneStore } from "#src/store/dungeons/battle/scene";
import { prettify } from "#src/util/text/prettify";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { sleepScene } from "vue-phaserjs";

export const PlayerAttack: State<typeof StateName.PlayerAttack> = {
  name: StateName.PlayerAttack,
  onEnter: async (scene) => {
    const attackManagerStore = useAttackManagerStore();
    const { playAttack } = attackManagerStore;
    const battleDialogStore = useBattleDialogStore();
    const { showMessageNoInputRequired } = battleDialogStore;
    const battlePlayerStore = useBattlePlayerStore();
    const { activeMonster } = storeToRefs(battlePlayerStore);
    const enemyActiveMonster = useEnemyActiveMonster(StateName.PlayerAttack);
    const battleSceneStore = useBattleSceneStore();
    const { attackOptionGrid } = battleSceneStore;
    const attack = attackOptionGrid.value;
    if (!attack)
      throw new InvalidOperationError(Operation.Read, "attackOptionGrid", "no attack chosen before PlayerAttack");

    await showMessageNoInputRequired(scene, `${prettify(activeMonster.value.key)} used ${prettify(attack.id)}.`);
    await sleepScene(scene, 500);
    await playAttack(scene, attack, true);
    const damage = getDamage(
      activeMonster.value.statistics.attack,
      attack.power,
      enemyActiveMonster.value.statistics.defense,
    );
    await takeDamage(true, damage);
    await battleStateMachine.setState(StateName.PlayerPostAttackCheck);
  },
};
