import type { Reaction } from "#src/models/combat/Reaction";
import type { TransformativeReaction } from "#src/models/combat/TransformativeReaction";
import type { Enemy } from "#src/models/enemy/Enemy";
import type { EnemyKind } from "#src/models/enemy/EnemyKind";
import type { Combatant } from "#src/models/kit/Combatant";
import type { KitContext } from "#src/models/kit/KitContext";

import { TransformativeReactionType } from "#src/models/combat/TransformativeReactionType";
import { collectKitEnergyDrops } from "#src/services/kit/collectKitEnergyDrops";
import { damageKitEnemy } from "#src/services/kit/damageKitEnemy";
import { landKitReactionReaches } from "#src/services/kit/landKitReactionReaches";
import { priceEnemyReactions } from "#src/services/kit/priceEnemyReactions";
import { priceTransformativeReaction } from "#src/services/kit/priceTransformativeReaction";
import { getReactionParticleDrops } from "#src/services/party/getReactionParticleDrops";

// The ticks one combatant owns on an enemy, with the reactions they triggered there, dealt from it. A Burning tick's
// Own damage is priced here, as the hit that lights Burning deals none of it, and the tick reaches on with the rest
export const strikeOwnedTicks = (
  enemy: Enemy,
  kind: EnemyKind,
  reactions: Reaction[],
  combatant: Combatant | undefined,
  context: KitContext,
): void => {
  if (!combatant || reactions.length === 0) return;
  const { poiseDamage, reachingReactions, transformativeDamage } = priceEnemyReactions(
    kind,
    enemy,
    reactions,
    combatant,
    undefined,
    context,
  );
  let burningDamage = 0;
  for (const { element, reactionType, spreadGauge } of reactions) {
    if (reactionType !== TransformativeReactionType.Burning) continue;
    burningDamage += priceTransformativeReaction(kind, enemy, { element, reactionType }, combatant, context);
    reachingReactions.push({ element, reactionType, spreadGauge });
  }
  collectKitEnergyDrops(
    [
      ...damageKitEnemy(
        enemy,
        { damage: transformativeDamage + burningDamage, poiseDamage },
        { isElemental: true },
        combatant,
        context,
      ),
      ...getReactionParticleDrops(context.party, reactions, combatant.elementalResonances),
    ],
    combatant.element,
    context,
  );
  landKitReactionReaches(
    reachingReactions.map((reaction): [Enemy, TransformativeReaction] => [enemy, reaction]),
    combatant,
    context,
  );
};
