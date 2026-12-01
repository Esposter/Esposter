import type { ImaginariumDifficulty } from "#src/models/imaginarium/ImaginariumDifficulty";
import type { ImaginariumMember } from "#src/models/imaginarium/ImaginariumMember";
import type { ImaginariumSeason } from "#src/models/imaginarium/ImaginariumSeason";

import { Element } from "#src/models/shared/Element";
import { IMAGINARIUM_VIGOR } from "#src/services/imaginarium/constants";
import { describe } from "vitest";

const EPOCH = new Date(0).toISOString().slice(0, 19);
export const IMAGINARIUM_MEMBER: ImaginariumMember = {
  burstEnergyCost: 40,
  energy: 0,
  healthShare: 1,
  isSpecialGuest: false,
  maxHealth: 1000,
  vigor: IMAGINARIUM_VIGOR,
};
export const IMAGINARIUM_SEASON: ImaginariumSeason = {
  beginsAt: EPOCH,
  difficultyIds: [1],
  elements: [Element.Pyro, Element.Hydro, Element.Cryo],
  endsAt: EPOCH,
  id: 1,
  openingCharacterIds: [1],
  openingTrials: [],
  rewardGroup: 1,
  specialGuestIds: [],
};
export const IMAGINARIUM_DIFFICULTY: ImaginariumDifficulty = {
  actCount: 3,
  alternateCastMinimum: 2,
  id: 1,
  level: 1,
  levelFloor: 60,
};
export const IMAGINARIUM_PROGRESS = {
  defeats: 3,
  defeatTarget: 3,
  elapsedMilliseconds: 0,
  timeLimitMilliseconds: 1000,
};

describe.todo("constants");
