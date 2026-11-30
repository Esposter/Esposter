import type { AttackTag } from "#src/models/combat/AttackTag";
import type { Enemy } from "#src/models/enemy/Enemy";
import type { Combatant } from "#src/models/kit/Combatant";
import type { KitContext } from "#src/models/kit/KitContext";

import { KitEventKind } from "#src/models/kit/KitEventKind";
import { emitKitEvent } from "#src/services/kit/emitKitEvent";
import { describe } from "vitest";

// An enemy the given combatant's attack of the given kind hits with its kit's plunge collision, as the kit sends it
export const hitKitEnemy = (enemy: Enemy, striker: Combatant, attackTag: AttackTag, context: KitContext) => {
  emitKitEvent(
    {
      attackTag,
      enemy,
      hit: striker.kit.plungeCollision,
      isCritical: false,
      isDefeated: false,
      kind: KitEventKind.DamageTaken,
      striker,
    },
    context,
  );
};

describe.todo("hitKitEnemy");
