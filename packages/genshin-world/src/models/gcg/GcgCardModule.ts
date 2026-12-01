import type { GcgCard } from "#src/models/gcg/GcgCard";
import type { GcgCostReduction } from "#src/models/gcg/GcgCostReduction";
import type { GcgCostSubject } from "#src/models/gcg/GcgCostSubject";
import type { GcgDamage } from "#src/models/gcg/GcgDamage";
import type { GcgDealtDamage } from "#src/models/gcg/GcgDealtDamage";
import type { GcgEffectContext } from "#src/models/gcg/GcgEffectContext";
import type { GcgPlayChoice } from "#src/models/gcg/GcgPlayChoice";
import type { GcgSideState } from "#src/models/gcg/GcgSideState";
import type { GcgSkill } from "#src/models/gcg/GcgSkill";
import type { GcgZoneCard } from "#src/models/gcg/GcgZoneCard";
import type { Element } from "#src/models/shared/Element";

// A card's behaviour, every hook optional. Each hook that acts on a card on the field receives that card's zone entry,
// Which it reads and changes: a usage or round spent, a counter kept. A card with a usage limit or a duration is taken
// Off the field once its usages or rounds run out, so its hooks set those, and do not remove it. The damage a skill
// Deals passes the additive hooks, then the multiplying ones, so a doubling is taken after every bonus
export interface GcgCardModule {
  checkIsPlayable?: (context: GcgEffectContext, targetIndex: number | undefined) => boolean;
  // Whether a card on a side's field is spent by what the side holds now, for a card that lasts while another card or a
  // Shield does, rather than while a usage or round lasts. The side is read after its cards are pruned by usages and
  // Rounds
  checkIsSpent?: (side: GcgSideState, zoneCard: GcgZoneCard) => boolean;
  checkIsSwitchFast?: (context: GcgEffectContext) => boolean;
  // The Piercing DMG a card deals to each opposing character on standby at the end phase, before its onEndPhase damage
  endPhaseStandbyPiercing?: number;
  immuneElement?: Element;
  initialCounter?: number;
  initialRounds?: number;
  initialUsages?: number;
  // Whether playing the card is a combat action, which passes the turn once it resolves, rather than a fast action,
  // Which does not
  isCombatAction?: boolean;
  // The most rounds a card that can stack holds: placed again, it adds its starting rounds up to this many, rather than
  // Refreshing to them
  maxRounds?: number;
  // The most usages a card that can stack holds: placed again, it adds its starting usages up to this many, rather than
  // Refreshing to them
  maxUsages?: number;
  modifyDamageDealt?: (context: GcgEffectContext, damage: GcgDamage, zoneCard: GcgZoneCard) => GcgDamage;
  // The damage the active character takes, as a number, and the element or kind of it, which a card reads when it
  // Reduces one kind alone
  modifyDamageReceived?: (
    context: GcgEffectContext,
    value: number,
    zoneCard: GcgZoneCard,
    damageType: GcgDamage["damageType"],
  ) => number;
  multiplyDamageDealt?: (context: GcgEffectContext, damage: GcgDamage, zoneCard: GcgZoneCard) => GcgDamage;
  onActionPhase?: (context: GcgEffectContext, zoneCard: GcgZoneCard) => void;
  // The hits a skill of either side landed, for a card on either side's field: the context's side is the card's own.
  // The `userSideIndex` is the side of the character who used the skill
  onAnySkillUsed?: (
    context: { userSideIndex: number } & GcgEffectContext,
    skill: GcgSkill,
    zoneCard: GcgZoneCard,
    dealt: GcgDealtDamage[],
  ) => void;
  // A side is handed the choice of its action, for a card on its field, before it chooses: the damage the card deals,
  // If any
  onBeforeAction?: (context: GcgEffectContext, zoneCard: GcgZoneCard) => GcgDamage | void;
  // A card is played by this card's side, for a card on that side's field: the played card is on the field and its own
  // Play has resolved, so a card that draws on the play reads the field as it now stands
  onCardPlayed?: (context: GcgEffectContext, playedCard: GcgCard, zoneCard: GcgZoneCard) => void;
  onCostPaid?: (context: GcgEffectContext, subject: GcgCostSubject, zoneCard: GcgZoneCard) => void;
  // A character's own cards hear it take DMG and survive it, once the damage has landed: its equipments, then its
  // Statuses
  onDamageTaken?: (context: GcgEffectContext, zoneCard: GcgZoneCard) => void;
  // A card attached to a character that has just been restored by a card's defeat replacement hears it, for the cards
  // Whose own state the replacement settles
  onDefeatReplaced?: (context: GcgEffectContext, zoneCard: GcgZoneCard) => void;
  onEndPhase?: (context: GcgEffectContext, zoneCard: GcgZoneCard) => GcgDamage | undefined;
  // A character of the opposing side is defeated, for a card on this side's field: the context names the character the
  // Card is attached to, for the hooks that act on it
  onOpposingDefeated?: (context: GcgEffectContext, zoneCard: GcgZoneCard) => void;
  onRollPhase?: (context: GcgEffectContext, zoneCard: GcgZoneCard) => void;
  // A side declares its round's end, for a card on its field, before the declaration counts: the damage the card deals,
  // If any
  onRoundEndDeclared?: (context: GcgEffectContext, zoneCard: GcgZoneCard) => GcgDamage | void;
  // The piercing DMG a card deals to every opposing character when its character's shield is depleted by a hit, or none
  onShieldDepleted?: (context: GcgEffectContext, zoneCard: GcgZoneCard) => number | undefined;
  // The hits the skill landed, its own damage and its standby piercing alike, with the reactions they triggered
  onSkillUsed?: (
    context: GcgEffectContext,
    skill: GcgSkill,
    zoneCard: GcgZoneCard,
    dealt: GcgDealtDamage[],
  ) => GcgDamage | void;
  // A summon leaves its side's field, for a support on that field: a summon that is discarded or spent counts, once for
  // Each
  onSummonDisappears?: (context: GcgEffectContext, zoneCard: GcgZoneCard) => void;
  onSwirl?: (context: GcgEffectContext, zoneCard: GcgZoneCard, element: Element) => void;
  onSwitch?: (context: GcgEffectContext, zoneCard: GcgZoneCard) => GcgDamage | void;
  permanentAura?: Element;
  // The choice the duel screen gives the card as it is played, for a card that takes one (Toss-Up's dice to reroll)
  play?: (context: GcgEffectContext, targetIndex: number | undefined, choice?: GcgPlayChoice) => void;
  reduceCost?: (
    context: GcgEffectContext,
    subject: GcgCostSubject,
    zoneCard: GcgZoneCard,
  ) => GcgCostReduction | undefined;
  // The HP a character is restored to, instead of being defeated, by a card attached to it that answers a defeat, or
  // None
  replaceDefeat?: (context: GcgEffectContext, zoneCard: GcgZoneCard) => number | undefined;
  skillOnPlay?: (context: GcgEffectContext, targetIndex: number | undefined) => GcgSkill | undefined;
  // The Techniques a card gives the character it is equipped to, each a combat action of its own, by skill id
  skills?: GcgSkill[];
  // The dice an opposing card adds to a cost the other side pays (its context is the card's own side), or none
  surchargeCost?: (context: GcgEffectContext, subject: GcgCostSubject, zoneCard: GcgZoneCard) => number | undefined;
  // The index of the character a card switches in when it is played, through the switch path (no die, no turn, the
  // Field's switch hooks), which the duel does after play and before the card's skill; undefined for no switch
  switchOnPlay?: (context: GcgEffectContext) => number | undefined;
}
