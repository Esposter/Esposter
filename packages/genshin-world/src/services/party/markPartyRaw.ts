import type { Party } from "#src/models/party/Party";

import { markRaw } from "vue";

// The state only the step reads is held raw, so the step's writes to it each step cost no reactive write: the party's
// Health changes not yet sent, Lunar-Charged cloud, Lunar-Crystallize, Verdant Dew and each member's elemental state.
// Each is marked raw again whenever replaceWorldParty swaps in another party's, so none is ever left reactive
export const markPartyRaw = (party: Party): Party => {
  markRaw(party.healthChanges);
  markRaw(party.lunarChargedCloud);
  markRaw(party.lunarCrystallize);
  markRaw(party.verdantDew);
  for (const { elementalState } of party.characterIdMemberMap.values()) markRaw(elementalState);
  return party;
};
