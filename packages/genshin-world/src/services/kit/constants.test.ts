import type { KitHit } from "#src/models/kit/KitHit";
import type { KitInput } from "#src/models/kit/KitInput";

import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { NOELLE_CHARACTER_ID } from "#src/services/kit/characters/noelleKit";
import { RAIDEN_CHARACTER_ID } from "#src/services/kit/characters/raidenKit";
import { XIANGLING_CHARACTER_ID } from "#src/services/kit/characters/xianglingKit";
import { LocomotionState } from "genshin-engine";
import { describe } from "vitest";

// The party the bench drives, the kit framework's proof kits, Raiden on the field first
export const PROOF_PARTY_CHARACTER_IDS = [
  RAIDEN_CHARACTER_ID,
  XIANGLING_CHARACTER_ID,
  NOELLE_CHARACTER_ID,
  TRAVELER_CHARACTER_ID,
];
// The other party member a suite deploys beside its wielder, a character other than the wielder
export const OTHER_CHARACTER_ID = 1;
// The third party member a suite deploys beside its wielder and the other member, a character other than both
export const THIRD_CHARACTER_ID = 3;
// The hit the blunt and melee suites strike with: a full-circle area of radius 1 and height 2, talent multiplier 1
export const KIT_HIT: KitHit = {
  hitArea: { angle: 2 * Math.PI, height: 2, radius: 1 },
  hitmarkSeconds: 0,
  poiseDamage: 1,
  talentMultiplier: 1,
};
// The input of a kit at rest: no button held or pressed, and the character standing idle on the ground
export const IDLE_KIT_INPUT: KitInput = {
  height: 0,
  isAttackHeld: false,
  isAttackPressed: false,
  isBurstPressed: false,
  isSkillHeld: false,
  isSkillPressed: false,
  locomotionState: LocomotionState.Idle,
};
// The input of a kit sprinting on the ground, with no button held or pressed
export const SPRINT_INPUT: KitInput = {
  height: 0,
  isAttackHeld: false,
  isAttackPressed: false,
  isBurstPressed: false,
  isSkillHeld: false,
  isSkillPressed: false,
  locomotionState: LocomotionState.Sprint,
};

describe.todo("constants");
