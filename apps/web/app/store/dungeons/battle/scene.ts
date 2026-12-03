import type { Attack } from "#src/models/dungeons/attack/Attack";
import type { PlayerInput } from "#src/models/dungeons/UI/input/PlayerInput";
import type { Direction } from "grid-engine-headless";
import type { SceneWithPlugins } from "vue-phaserjs";

import { Grid } from "#src/models/dungeons/Grid";
import { ActivePanel } from "#src/models/dungeons/scene/battle/menu/ActivePanel";
import { PlayerOption } from "#src/models/dungeons/scene/battle/menu/PlayerOption";
import { StateName } from "#src/models/dungeons/state/battle/StateName";
import { PlayerSpecialInput } from "#src/models/dungeons/UI/input/PlayerSpecialInput";
import { ATTACK_DISPLAY_LIMIT, ATTACK_ROW_SIZE } from "#src/services/dungeons/attack/constants";
import { battleStateMachine } from "#src/services/dungeons/scene/battle/battleStateMachine";
import { checkIsPlayerSpecialInput } from "#src/services/dungeons/UI/input/checkIsPlayerSpecialInput";
import { useBattlePlayerStore } from "#src/store/dungeons/battle/player";
import { useDialogStore } from "#src/store/dungeons/dialog";
import { useExperienceBarStore } from "#src/store/dungeons/UI/experienceBar";
import { exhaustiveGuard, getResultAsync, noop } from "@esposter/shared";

export const useBattleSceneStore = defineStore("dungeons/battle/scene", () => {
  const dialogStore = useDialogStore();
  const { onPlayerInput: onDialogPlayerInput } = dialogStore;
  const battlePlayerStore = useBattlePlayerStore();
  // Held by the store rather than at module scope, so each Pinia instance starts with its own cursor
  const attackOptionGrid = markRaw(
    new Grid<(Attack | undefined)[][]>({
      grid: computed(() => {
        const attacks = battlePlayerStore.attacks.slice(0, ATTACK_DISPLAY_LIMIT);
        // A slot the monster has no attack for is a hole, which the cursor does not land on
        return Array.from({ length: ATTACK_DISPLAY_LIMIT / ATTACK_ROW_SIZE }, (_row, rowIndex) =>
          Array.from(
            { length: ATTACK_ROW_SIZE },
            (_column, columnIndex) => attacks[rowIndex * ATTACK_ROW_SIZE + columnIndex],
          ),
        );
      }),
    }),
  );
  const playerBattleMenuOptionGrid = markRaw(
    new Grid<[[PlayerOption, PlayerOption], [PlayerOption, PlayerOption]]>({
      grid: [
        [PlayerOption.Fight, PlayerOption.Switch],
        [PlayerOption.Item, PlayerOption.Flee],
      ],
    }),
  );
  const activePanel = ref<ActivePanel>(ActivePanel.Info);
  // The party's available monsters show once the player's monster info has slid into place
  const isAvailableMonsterListVisible = ref(false);
  const experienceBarStore = useExperienceBarStore();
  // The scene's update event is the frame loop, which drops whatever its listener returns — so the input this
  // Entry point runs reports its own failure rather than leaving one rejection per frame with no handler
  const onPlayerInput = (scene: SceneWithPlugins, input: PlayerInput) =>
    getResultAsync(async () => {
      if (await onDialogPlayerInput(scene, input)) return;
      else if (checkIsPlayerSpecialInput(input)) await onPlayerSpecialInput(input);
      else onPlayerDirectionInput(input);
    }).match(noop, console.error);

  const onPlayerSpecialInput = async (playerSpecialInput: PlayerSpecialInput) => {
    switch (playerSpecialInput) {
      case PlayerSpecialInput.Cancel:
        activePanel.value = ActivePanel.Option;
        return;
      case PlayerSpecialInput.Confirm:
        if (experienceBarStore.isAnimating) {
          experienceBarStore.isSkipAnimations = true;
          experienceBarStore.isAnimating = false;
        } else if (activePanel.value === ActivePanel.Option) await onSelectPlayerOption();
        else if (activePanel.value === ActivePanel.AttackOption && attackOptionGrid.value)
          await battleStateMachine.setState(StateName.EnemyInput);
        return;
      case PlayerSpecialInput.Enter:
        return;
      default:
        exhaustiveGuard(playerSpecialInput);
    }
  };

  const onPlayerDirectionInput = (direction: Direction) => {
    if (activePanel.value === ActivePanel.Option) playerBattleMenuOptionGrid.move(direction);
    else if (activePanel.value === ActivePanel.AttackOption) attackOptionGrid.move(direction);
  };

  const onSelectPlayerOption = async () => {
    switch (playerBattleMenuOptionGrid.value) {
      case PlayerOption.Fight:
        activePanel.value = ActivePanel.AttackOption;
        return;
      case PlayerOption.Flee:
        await battleStateMachine.setState(StateName.FleeAttempt);
        return;
      case PlayerOption.Item:
        await battleStateMachine.setState(StateName.ItemAttempt);
        return;
      case PlayerOption.Switch:
        await battleStateMachine.setState(StateName.SwitchAttempt);
        return;
      default:
        exhaustiveGuard(playerBattleMenuOptionGrid.value);
    }
  };

  return { activePanel, attackOptionGrid, isAvailableMonsterListVisible, onPlayerInput, playerBattleMenuOptionGrid };
});
