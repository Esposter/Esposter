import type { Party } from "#src/models/party/Party";

import { PartyTeamResult } from "#src/models/party/PartyTeamResult";
import { checkIsCharacterDown } from "#src/services/party/checkIsCharacterDown";
import { getPartyTeam } from "#src/services/party/getPartyTeam";
import { Operation } from "@esposter/shared";

// Deploys a team set up in Party Setup, its first member standing taking the field: refused for a team with nobody in
// It, and for one whose members are all down
export const deployPartyTeam = (party: Party, teamIndex: number): PartyTeamResult => {
  const team = getPartyTeam(party, teamIndex, Operation.Update);
  const activeIndex = team.characterIds.findIndex((characterId) => !checkIsCharacterDown(party, characterId));
  if (team.characterIds.length === 0) return PartyTeamResult.Empty;
  else if (activeIndex === -1) return PartyTeamResult.Down;
  party.activeIndex = activeIndex;
  party.deployedTeamIndex = teamIndex;
  return PartyTeamResult.Done;
};
