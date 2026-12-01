import type { Party } from "#src/models/party/Party";

import { markPartyRaw } from "#src/services/party/markPartyRaw";

// A party the world holds, given another party's members and teams in its place. It is changed where it stands and not
// Swapped for a new one, so everything that was handed the party keeps the same one
export const replaceWorldParty = (worldParty: Party, party: Party) => {
  Object.assign(worldParty, markPartyRaw(party));
};
