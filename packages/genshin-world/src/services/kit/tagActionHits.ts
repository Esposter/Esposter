import type { AttackTag } from "#src/models/combat/AttackTag";
import type { KitAction } from "#src/models/kit/KitAction";

import { tagHit } from "#src/services/kit/tagHit";

export const tagActionHits = (actions: readonly KitAction[], attackTag: AttackTag): void => {
  for (const { hits } of actions) for (const hit of hits) tagHit(hit, attackTag);
};
