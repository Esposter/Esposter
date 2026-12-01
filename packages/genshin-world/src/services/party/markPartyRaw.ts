import type { Party } from "#src/models/party/Party";

import { markRaw } from "vue";

// The state no screen reads and the step writes is held raw, so the step's writes to it cost no reactive write: the
// Step's own timers and scratch as a whole, Lunar-Crystallize, Verdant Dew and each member's elemental state. Each is
// Marked raw again whenever replaceWorldParty swaps in another party's, so none is ever left reactive
export const markPartyRaw = (party: Party): Party => {
  markRaw(party.step);
  markRaw(party.lunarCrystallize);
  markRaw(party.verdantDew);
  for (const { elementalState } of party.characterIdMemberMap.values()) markRaw(elementalState);
  return party;
};
