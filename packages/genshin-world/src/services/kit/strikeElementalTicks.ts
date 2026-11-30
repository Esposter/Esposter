import type { KitContext } from "#src/models/kit/KitContext";

import { TransformativeReactionType } from "#src/models/combat/TransformativeReactionType";
import { checkIsEnemyStrikable } from "#src/services/enemy/checkIsEnemyStrikable";
import { getEnemyKind } from "#src/services/enemy/getEnemyKind";
import { strikeOwnedTicks } from "#src/services/kit/strikeOwnedTicks";

// The reactions the standing enemies' elements brought on their own since the last step, struck and emptied. The
// Electro-Charged ticks are dealt from the combatant whose element last charged the enemy, and the Burning ticks, with
// What their Pyro triggered there, from the one whose element last lit or fed its Burning, each dropping the enemy's
// Energy to the team and reaching on as its reach does. A tick no combatant owns deals nothing
export const strikeElementalTicks = (context: KitContext): void => {
  const { enemyMap, enemyTables } = context;
  for (const enemy of enemyMap.values()) {
    const { burningCombatant, electroChargedCombatant, elementalReactions: reactions } = enemy;
    if (reactions.length === 0) continue;
    enemy.elementalReactions = [];
    if (!checkIsEnemyStrikable(enemy)) continue;
    const kind = getEnemyKind(enemyTables.enemyKindMap, enemy.enemyKindId);
    // Only a Burning tick's Pyro triggers reactions of its own, so every reaction but Electro-Charged's is Burning's
    strikeOwnedTicks(
      enemy,
      kind,
      reactions.filter((reaction) => reaction.reactionType === TransformativeReactionType.ElectroCharged),
      electroChargedCombatant,
      context,
    );
    strikeOwnedTicks(
      enemy,
      kind,
      reactions.filter((reaction) => reaction.reactionType !== TransformativeReactionType.ElectroCharged),
      burningCombatant,
      context,
    );
  }
};
