import type { Party } from "#src/models/party/Party";

import { markPartyRaw } from "#src/services/party/markPartyRaw";
import { reactive } from "vue";

// The party as the world holds it: reactive, so the screen redraws its members and teams as they change
export const createWorldParty = (party: Party): Party => reactive(markPartyRaw(party));
