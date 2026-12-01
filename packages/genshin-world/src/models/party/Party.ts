import type { PartyLunarCrystallize } from "#src/models/party/PartyLunarCrystallize";
import type { PartyMember } from "#src/models/party/PartyMember";
import type { PartyStep } from "#src/models/party/PartyStep";
import type { PartyTeam } from "#src/models/party/PartyTeam";
import type { VerdantDew } from "#src/models/party/VerdantDew";

// The player's party: the teams set up in Party Setup, the one deployed, the index of its member on the field, each
// Character's own HP, energy and cooldowns by its id, the seconds on the world's clock at the last switch, the Verdant
// Dew the party holds and its Lunar-Crystallize. The timers and scratch the step keeps between frames are held apart
// Under step, which no save holds
export interface Party {
  activeIndex: number;
  characterIdMemberMap: Map<number, PartyMember>;
  deployedTeamIndex: number;
  lunarCrystallize: PartyLunarCrystallize;
  // The Moonridge Dew the party holds, up to three, which Columbina's Lunar-Blooms gain and a Lunar-Bloom skill spends
  // After its Verdant Dew
  moonridgeDew: number;
  step: PartyStep;
  switchedSeconds: number;
  teams: PartyTeam[];
  verdantDew: VerdantDew;
}
