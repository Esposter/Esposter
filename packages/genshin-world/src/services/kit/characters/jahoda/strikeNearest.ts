import type { JahodaRobotSettings } from "#src/models/kit/characters/jahoda/JahodaRobotSettings";
import type { Combatant } from "#src/models/kit/Combatant";
import type { KitContext } from "#src/models/kit/KitContext";
import type { Element } from "#src/models/shared/Element";

import { getNearestLivingEnemies } from "#src/services/kit/getNearestLivingEnemies";
import { queueKitPassiveHit } from "#src/services/kit/queueKitPassiveHit";

// The nearest live enemies to the body, up to the count, each struck once with the element the robot absorbed
export const strikeNearest = (
  context: KitContext,
  combatant: Combatant,
  element: Element,
  { strikeHit, strikeTargetCount }: JahodaRobotSettings,
): void => {
  const { body, enemyMap } = context;
  const nearest = getNearestLivingEnemies(enemyMap.values(), body.position, strikeTargetCount);
  for (const enemy of nearest) queueKitPassiveHit(context, combatant, { ...strikeHit, element }, enemy);
};
