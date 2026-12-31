import type { DishUse } from "#src/models/cooking/DishUse";
import type { PartyMember } from "#src/models/party/PartyMember";

// A single-target dish can revive a fallen member or feed a standing one.
export const checkIsDishRecipient = (dish: DishUse, member: PartyMember): boolean =>
  (dish.revive !== undefined) === (member.healthShare === 0);
