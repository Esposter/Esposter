import type { Party } from "#src/models/party/Party";

import { checkIsPartyTeam } from "#src/services/party/checkIsPartyTeam";
import { DEFAULT_PARTY_TEAM_COUNT, PARTY_SWITCH_COOLDOWN_SECONDS } from "#src/services/party/constants";
import { createPartyMember } from "#src/services/party/createPartyMember";
import { InvalidOperationError, Operation } from "@esposter/shared";

// A party as the game starts one: its four default teams, the first deployed with these characters and its first member
// On the field, each of them standing at full HP, a switch allowed at once, and no Verdant Dew, Lunar-Charged cloud or
// Lunar-Crystallize. The deployed team needs someone on the field, so it is refused empty as well as past a team's
// Rules
export const createParty = (characterIds: number[]): Party => {
  if (characterIds.length === 0 || !checkIsPartyTeam(characterIds))
    throw new InvalidOperationError(
      Operation.Create,
      createParty.name,
      `team 0 cannot hold ${characterIds.join(", ")}`,
    );
  return {
    activeIndex: 0,
    characterIdMemberMap: new Map(characterIds.map((characterId) => [characterId, createPartyMember()])),
    deployedTeamIndex: 0,
    lunarCrystallize: { contributorIds: new Set(), count: 0, moondrifts: [] },
    moonridgeDew: 0,
    step: {
      fallSecondsRemaining: 0,
      healthChanges: [],
      lunarChargedCloud: { secondsRemaining: 0, tickSeconds: 0 },
      lunarHarmonyCooldownSeconds: 0,
      nightsoulBurstCooldownSeconds: 0,
      particleCooldownSecondsMap: new Map(),
      verdantGatheredSeconds: 0,
      verdantGatheringSeconds: 0,
    },
    switchedSeconds: -PARTY_SWITCH_COOLDOWN_SECONDS,
    teams: Array.from({ length: DEFAULT_PARTY_TEAM_COUNT }, (_value, index) => ({
      characterIds: index === 0 ? characterIds : [],
      name: "",
    })),
    verdantDew: { count: 0 },
  };
};
