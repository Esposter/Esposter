import type { GcgCost } from "#src/models/gcg/GcgCost";

import { GcgCostKind } from "#src/models/gcg/GcgCostKind";
import { GcgSkillKind } from "#src/models/gcg/GcgSkillKind";
import { Element } from "#src/models/shared/Element";
import {
  INUZAKA_ALL_ROUND_DEFENSE_SKILL_ID,
  TENGU_STORMCALL_SKILL_ID,
  TENKO_KENSHIN_ID,
} from "#src/services/gcg/cards/constants";
import { createSkill } from "#src/services/gcg/cards/createSkill.test";
import { describe } from "vitest";

// Deck 14405's cards: the skills and the Electro die the suites of Kokomi, Itto, Masatsu, Nereid, Royal and Tenko read
export const KOKOMI_ID = 1205;
const KURAGE_OATH_ID = 12_052;
export const KURAGE = createSkill(KURAGE_OATH_ID, "Char_Skill_12052", GcgSkillKind.ElementalSkill);
export const ITTO_NORMAL_ATTACK = createSkill(16_051, "Effect_Damage_Physic_2", GcgSkillKind.NormalAttack);
const MASATSU_ZETSUGI_ID = 16_052;
export const MASATSU = createSkill(MASATSU_ZETSUGI_ID, "Char_Skill_16052", GcgSkillKind.ElementalSkill);
const NEREID_ASCENSION_ID = 12_053;
export const NEREID = createSkill(NEREID_ASCENSION_ID, "Char_Skill_12053", GcgSkillKind.ElementalBurst);
const ROYAL_DESCENT_ID = 16_053;
export const ROYAL = createSkill(ROYAL_DESCENT_ID, "Char_Skill_16053", GcgSkillKind.ElementalBurst);
export const TENKO = createSkill(TENKO_KENSHIN_ID, "Char_Skill_14083", GcgSkillKind.ElementalBurst);
export const ELECTRO_DIE: GcgCost = { count: 2, element: Element.Electro, kind: GcgCostKind.Dice };

// Deck 14410's cards: the skills of Tengu Stormcall and Sara's normal attack, and the Abyss Lector's id
export const ABYSS_LECTOR_ID = 2302;
export const TENGU_STORMCALL = createSkill(TENGU_STORMCALL_SKILL_ID, "Char_Skill_14062", GcgSkillKind.ElementalSkill);
export const SARA_NORMAL_ATTACK = createSkill(14_061, "Effect_Damage_Physic_2", GcgSkillKind.NormalAttack);

// Deck 15004's cards: the Hydro Defender's id, a synthetic card id, and the skills of Inuzaka and Pyro Scorpion
export const HYDRO_DEFENDER_ID = 2101;
export const CARD_ID = 999_999;
export const INUZAKA = createSkill(INUZAKA_ALL_ROUND_DEFENSE_SKILL_ID, "Char_Skill_16062", GcgSkillKind.ElementalSkill);
export const PYRO_SKILL = createSkill(12_002, "Effect_Damage_Fire_3", GcgSkillKind.ElementalSkill, [
  { count: 3, element: Element.Pyro, kind: GcgCostKind.Dice },
]);

describe.todo("constants");
