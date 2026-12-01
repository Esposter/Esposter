import type { Combatant } from "#src/models/kit/Combatant";
import type { KitContext } from "#src/models/kit/KitContext";

import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { OTHER_CHARACTER_ID } from "#src/services/kit/constants.test";
import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { createParty } from "#src/services/party/createParty";
import { describe } from "vitest";

// The team context of a suite whose wielder and one other member are deployed, with the named member on the field
export const createTeamContext = (wielder: Combatant, other: Combatant, activeCombatant = wielder): KitContext =>
  createKitTestContext(wielder, {
    activeCombatant,
    characterIdCombatantMap: new Map([
      [OTHER_CHARACTER_ID, other],
      [TRAVELER_CHARACTER_ID, wielder],
    ]),
    party: createParty([TRAVELER_CHARACTER_ID, OTHER_CHARACTER_ID]),
  });

describe.todo("createTeamContext");
