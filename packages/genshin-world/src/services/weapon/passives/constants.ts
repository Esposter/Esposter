import type { Attribute } from "#src/models/character/Attribute";
import type { AttackArea } from "#src/models/kit/AttackArea";
import type { KitHitbox } from "#src/models/kit/KitHitbox";

import { AttackTag } from "#src/models/combat/AttackTag";
import { ElementDamageBonusAttributeMap } from "#src/services/combat/damage/ElementDamageBonusAttributeMap";

// The area a passive's extra hit reaches about its wielder when the passive names a small AoE. The game's own area is
// Not in the dump, so this is provisional
export const SMALL_AOE_AREA: AttackArea = { angle: 2 * Math.PI, height: 5, radius: 2 };
// The circle the hit strikes about its enemy, as gcsim's 1.6-metre circle does
export const TEACHINGS_OF_THE_FOREST_HITBOX: KitHitbox = {
  offset: { x: 0, z: 0 },
  shape: { kind: "circle", radius: 1.6 },
};
// Liyue's region id, which Lithic Axiom: Unity counts its party from
export const LIYUE_REGION_ID = "liyue";
// The status ids of the passives whose helpers and suites read their statuses back by id
export const AZURE_TEARDROP_RISE_ID = "azureTeardropRise";
export const BOUNDLESS_BLESSING_ID = "boundlessBlessing";
export const BOUNDLESS_BLESSING_CLOCK_ID = "boundlessBlessingClock";
export const CHORD_HARMONIC_ID = "harmonic";
export const PATHFINDERS_LIGHT_ID = "pathfindersLight";
export const SUCCESSION_ENERGY_ID = "successionEnergy";
export const SUCCESSION_ID = "succession";
export const WAVESPLITTER_ID = "wavesplitter";
// The seven elements' DMG Bonus attributes, which a passive naming all Elemental DMG raises alike
export const ELEMENTAL_DAMAGE_BONUS_ATTRIBUTES: readonly Attribute[] = Object.values(ElementDamageBonusAttributeMap);
// The most stacks an Emblem a weapon's passive gives its wielder holds, the three levels its rows give a bonus for
export const EMBLEM_MAXIMUM_STACKS = 3;
// The status id and buff sources that a passive's suite asserts by value, imported rather than mirrored
export const EAGLE_SPEAR_ID = "eagleSpear";
export const ECHO_OF_A_VOW_SOURCE = "echoOfAVow";
export const EVERNIGHT_DUET_NORMAL_ATTACK_SOURCE = "evernightDuetElementalSkill";
export const JADE_SOURCE = "jadeCirculation";
// The statuses a Dolorous Stroke path raises, and the attack and skill tags whose hits extend each one
export const IRREPARABLE_ID = "irreparable";
export const UNFORGIVABLE_ID = "unforgivable";
export const DOLOROUS_STROKE_ATTACK_TAGS = new Set<AttackTag | undefined>([
  AttackTag.ChargedAttack,
  AttackTag.NormalAttack,
]);
export const DOLOROUS_STROKE_SKILL_TAGS = new Set<AttackTag | undefined>([
  AttackTag.ElementalBurst,
  AttackTag.ElementalSkill,
]);
// The buff sources the Purifying Crown and Repentance suites assert by value, imported rather than mirrored
export const PURIFYING_CROWN_SOURCE = "purifyingCrown";
export const REPENTANCE_AND_REDEMPTION_SOURCE = "repentanceAndRedemption";
// The status ids and buff source of Oppidan Ambush, which the passive and its helpers share
export const OPPIDAN_AMBUSH_DECAY_ID = "oppidanAmbushDecay";
export const OPPIDAN_AMBUSH_HOLD_ID = "oppidanAmbushHold";
export const OPPIDAN_AMBUSH_SOURCE = "oppidanAmbush";
// The buff source Press the Advantage names its stacks from, which its suite asserts by prefix
export const PRESS_THE_ADVANTAGE_SOURCE = "pressTheAdvantage";
