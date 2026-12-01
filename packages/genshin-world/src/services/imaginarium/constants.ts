import type { ImaginariumCompanionEvent } from "#src/models/imaginarium/ImaginariumCompanionEvent";
import type { ImaginariumStats } from "#src/models/imaginarium/ImaginariumStats";

// The characters that perform each stage of a run, its Principal Cast, each spending one of its Vigor on the stage
export const IMAGINARIUM_PERFORMER_COUNT = 4;
// The Vigor each character has for a run, which only a Mystery Cache's option restores
export const IMAGINARIUM_VIGOR = 2;
// The Blessing Level each Alternate Cast member past the number its difficulty asks adds
export const IMAGINARIUM_BLESSING_LEVEL_PER_EXTRA_MEMBER = 2;
// What one level of Blessing adds to a cast member, as the wiki gives it: Max HP, ATK, DEF and Elemental Mastery
export const IMAGINARIUM_BLESSING_LEVEL_STATS: Readonly<ImaginariumStats> = {
  attack: 50,
  defense: 50,
  elementalMastery: 20,
  maxHealth: 800,
};
// The multiple a special guest's Blessing Level stats are given at, twice a cast member's
export const IMAGINARIUM_SPECIAL_GUEST_BLESSING_MULTIPLIER = 2;
// The percent an owned opening character takes more of its Max HP, ATK and DEF for the season, against a base of one
// Hundred
export const IMAGINARIUM_OPENING_CHARACTER_BONUS_PERCENT = 20;
export const IMAGINARIUM_PERCENT_BASE = 100;
// The Stellas an act's star challenge gives, every reward of a run taking this many
export const IMAGINARIUM_STELLAS_PER_REWARD = 3;
// The Fantasia Flowers a Battle Event gives, Battle: Normal's; Elite Assault and High-Pressure Defense give 110 and the
// Climactic Showdown 125
export const IMAGINARIUM_BATTLE_FLOWERS = 90;
// The Alternate Cast members a Battle Event offers to join the Principal Cast, one of them chosen
export const IMAGINARIUM_BATTLE_CHOICE_COUNT = 2;
// The Fantasia Flowers a Companion: Select or Companion: Random event costs. The installed dump holds no Imaginarium
// Table, so Select's 80 is not read from it, and Random's is the wiki's
export const IMAGINARIUM_COMPANION_FLOWER_PRICE = 80;
// The Invite event: six characters of any element, offered for 100 Fantasia Flowers
export const IMAGINARIUM_INVITE_COMPANION_EVENT: ImaginariumCompanionEvent = {
  flowerPrice: 100,
  pool: { offerCount: 6 },
};
// The chances to reroll the events a Mystery Cache's Surprise: Reroll! option gives, and the rerolls one reroll spends.
// The wiki gives no base count of rerolls and no price of one, so both are provisional
export const IMAGINARIUM_REROLL_CHANCES = 2;
export const IMAGINARIUM_REROLL_COST = 1;
// The rewinds one rewind spends. The wiki gives no count of the rewinds a run holds, only that they are limited, so the
// Run states its count and one rewind costs one
export const IMAGINARIUM_REWIND_COST = 1;
