import { useBattleMonsterStore } from "#src/composables/dungeons/scene/battle/monster/useBattleMonsterStore";
import { animateOrSkip } from "#src/services/dungeons/animation/animateOrSkip";
import { getTweenRange } from "#src/services/dungeons/animation/getTweenRange";
import { useBattleSceneStore } from "#src/store/dungeons/battle/scene";
import { useTweenAsync } from "vue-phaserjs";

export const animateMonsterInfoContainerAppear = (isEnemy: boolean) => {
  const battleMonsterStore = useBattleMonsterStore(isEnemy);
  const { initialMonsterInfoContainerPosition } = battleMonsterStore;
  const { monsterInfoContainerPosition, monsterInfoContainerTween } = storeToRefs(battleMonsterStore);
  const battleSceneStore = useBattleSceneStore();
  const { isAvailableMonsterListVisible } = storeToRefs(battleSceneStore);
  const xEnd = isEnemy ? 0 : 556;

  monsterInfoContainerPosition.value = structuredClone(initialMonsterInfoContainerPosition);

  const onAppear = () => {
    monsterInfoContainerPosition.value.x = xEnd;
    if (!isEnemy) isAvailableMonsterListVisible.value = true;
  };
  return animateOrSkip(
    () =>
      useTweenAsync(monsterInfoContainerTween, {
        delay: 0,
        duration: 800,
        onComplete: onAppear,
        x: getTweenRange(monsterInfoContainerPosition.value.x, xEnd),
      }),
    onAppear,
  );
};
