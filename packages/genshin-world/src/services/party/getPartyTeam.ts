import type { Party } from "#src/models/party/Party";
import type { PartyTeam } from "#src/models/party/PartyTeam";
import type { Operation } from "@esposter/shared";

import { InvalidOperationError } from "@esposter/shared";

// The team a team-index operation reads, refused for an index the party holds no team at
export const getPartyTeam = (party: Party, teamIndex: number, operation: Operation): PartyTeam => {
  const team = party.teams[teamIndex];
  if (!team) throw new InvalidOperationError(operation, getPartyTeam.name, `no team ${teamIndex}`);
  return team;
};
