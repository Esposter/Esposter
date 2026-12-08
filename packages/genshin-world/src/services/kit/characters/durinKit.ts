import type { Reaction } from "#src/models/combat/Reaction";
import type { KitAction } from "#src/models/kit/KitAction";
import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitEvent } from "#src/models/kit/KitEvent";
import type { KitHit } from "#src/models/kit/KitHit";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";

import { AttackTag } from "#src/models/combat/AttackTag";
import { ReactionType } from "#src/models/combat/ReactionType";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import { ElementDamageBonusAttributeMap } from "#src/services/combat/damage/ElementDamageBonusAttributeMap";
import { createDragonOnStart } from "#src/services/kit/characters/durin/createDragonOnStart";
import { endWindow } from "#src/services/kit/characters/durin/endWindow";
import { CONSTELLATION_2, CONSTELLATION_6 } from "#src/services/kit/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { buffKitTeam } from "#src/services/kit/effects/buffKitTeam";
import { checkHasKitStatus } from "#src/services/kit/effects/checkHasKitStatus";
import { endKitStatus } from "#src/services/kit/effects/endKitStatus";
import { enterKitStance } from "#src/services/kit/effects/enterKitStance";
import { startKitCooldown } from "#src/services/kit/effects/startKitCooldown";
import { gainPartyMemberEnergy } from "#src/services/party/gainPartyMemberEnergy";

export const DURIN_CHARACTER_ID = 10_000_123;
// Measured: gcsim (MIT) durin/skill.go, the recasts' Denial and Confirmation both last 30 seconds, and the black one
// Sets the burst to As the Stars Smolder until a white recast ends it. A recast also gives the skill's energy, once
// Every six seconds https://github.com/genshinsim/gcsim/tree/v2.47.2/internal/characters/durin
const BLACK_STATUS_SECONDS = 30;
const BLACK_STATUS_ID = "denial-of-darkness";
const SKILL_ENERGY_ICD_SECONDS = 6;
const SKILL_ENERGY_ICD_STATUS_ID = "durin-skill-energy-icd";
// Constellation 6, Dual Birth: his Elemental Burst DMG ignores 30% of the enemy's DEF, as the table's paramList 0.3
// Gives
const CONSTELLATION_6_DEFENCE_IGNORED = 0.3;
// Constellation 2, Unground Visions: for 20 seconds after a burst, a reaction the team triggers, or a Pyro or Dendro
// Hit on a Burning enemy, gives the team 50% DMG Bonus of the elements it involves for 6 seconds, as gcsim (MIT)
// `durin/cons.go` gives it. The window is one status, restarted by each burst
const CONSTELLATION_2_WINDOW_ID = "durin-constellation-2-window";
const CONSTELLATION_2_WINDOW_SECONDS = 20;
const CONSTELLATION_2_DAMAGE_BONUS = 0.5;
const CONSTELLATION_2_BONUS_SECONDS = 6;
const CONSTELLATION_2_SOURCE = "durin-constellation-2";
// The elements a reaction gives the Constellation 2 bonus to, as gcsim's reaction map gives them: each reaction's own
// Elements, Pyro included, and a Swirl or a Crystallize only when its element is Pyro
const getReactionElements = ({ element, reactionType }: Reaction): Element[] => {
  switch (reactionType) {
    case ReactionType.Burning:
      return [Element.Dendro, Element.Pyro];
    case ReactionType.Crystallize:
      return element === Element.Pyro ? [Element.Geo, Element.Pyro] : [];
    case ReactionType.Melt:
      return [Element.Cryo, Element.Pyro];
    case ReactionType.Overloaded:
      return [Element.Electro, Element.Pyro];
    case ReactionType.Swirl:
      return element === Element.Pyro ? [Element.Anemo, Element.Pyro] : [];
    case ReactionType.Vaporize:
      return [Element.Hydro, Element.Pyro];
    default:
      return [];
  }
};
// The elements a Constellation 2 event gives the team's bonus to: the reactions a hit triggers, or Pyro and Dendro for
// A Pyro or Dendro hit on a Burning enemy, as gcsim's OnEnemyDamage hook gives them
const getConstellation2Elements = (event: KitEvent): Element[] => {
  if (event.kind === KitEventKind.ReactionTriggered) return event.reactions.flatMap(getReactionElements);
  const isBurningPyroOrDendroHit =
    event.kind === KitEventKind.EnemyHit &&
    event.enemy.burningCombatant !== undefined &&
    (event.element === Element.Pyro || event.element === Element.Dendro);
  return isBurningPyroOrDendroHit ? [Element.Pyro, Element.Dendro] : [];
};
// Starts the burst's Dragon as it did, and opens Constellation 2's window beside it
const createBurstOnStart = (hits: KitHit[]): NonNullable<KitAction["onStart"]> => {
  const startDragon = createDragonOnStart(hits);
  return (context, target) => {
    startDragon?.(context, target);
    if (context.activeCombatant.constellationCount < CONSTELLATION_2) return;
    addKitStatus(context.kitEffectState, context.activeCombatant.characterId, {
      id: CONSTELLATION_2_WINDOW_ID,
      secondsRemaining: CONSTELLATION_2_WINDOW_SECONDS,
    });
  };
};
// Durin's behaviour: Tap E opens the window's stance, whose normal attack is Denial of Darkness, the black recast, and
// Whose skill press is the chain's Confirmation of Purity, the white recast, each recast ending the window and giving
// The skill's energy. Denial of Darkness sets the burst to its black variant, As the Stars Smolder, until Confirmation
// Of Purity ends it, and each burst casts its Dragon on its target. Not built yet: his passives and most
// Constellations, which read the burst's state and the Burning and Pyro reactions the framework does not price for a
// Passive yet, and
// The Pyro particles of his recasts, which need a particle a hit drops with its own delay and internal cooldown, which
// No hook gives a kit yet Constellation 1 needs the burst's Principle of Purity and As the Stars Smolder states to
// Change what the burst does. Constellation 2 is built: the reactions the team triggers in the burst's window give the
// Team the DMG bonus of the elements they involve. Constellation 4 needs the Cycle of Enlightenment's consuming effects
// And the burst's 40% DMG, neither built. Constellation 6's 30% DEF ignore is built, and its two states' effects
// Are not
export const createDurinKitBehaviour = ({
  kit,
  readHits,
  readParameter,
  readStance,
}: KitRecordReader): KitBehaviour => {
  // The window's stance lasts the chain's window
  const windowSeconds = kit.elementalSkillChain?.windowSeconds ?? 0;
  const recastEnergy = readParameter("recastEnergy");
  // Each recast gives the skill's energy once every six seconds, as gcsim's energy ICD does
  const gainRecastEnergy = ({ activeCombatant: combatant, kitEffectState, party }: KitContext): void => {
    if (!startKitCooldown(kitEffectState, combatant.characterId, SKILL_ENERGY_ICD_STATUS_ID, SKILL_ENERGY_ICD_SECONDS))
      return;
    gainPartyMemberEnergy(party, combatant, recastEnergy);
  };
  // Denial of Darkness is the window's normal attack, a stance's one string of three hits, so it is the stance's normal
  // Attacks, though its hits are Elemental Art DMG, gcsim's AttackTagElementalArt in durin/skill.go
  const recastWindow = readStance("recastWindow", {
    normalAttacks: [
      {
        onStart: (start) => {
          endWindow(start);
          gainRecastEnergy(start);
          addKitStatus(start.kitEffectState, start.activeCombatant.characterId, {
            id: BLACK_STATUS_ID,
            secondsRemaining: BLACK_STATUS_SECONDS,
          });
        },
      },
    ],
  });
  return {
    burst: { onStart: createBurstOnStart(readHits("whiteDragonTicks")) },
    getStrikeDefenceIgnored: ({ attackTag, combatant }) =>
      combatant.constellationCount >= CONSTELLATION_6 && attackTag === AttackTag.ElementalBurst
        ? CONSTELLATION_6_DEFENCE_IGNORED
        : 0,
    burstVariant: {
      checkIsActive: ({ activeCombatant: combatant, kitEffectState }) =>
        checkHasKitStatus(kitEffectState.effects, combatant.characterId, BLACK_STATUS_ID),
      onStart: createBurstOnStart(readHits("blackDragonTicks")),
    },
    // Constellation 2: while the window holds, a reaction the team triggers, or a Pyro or Dendro hit on a Burning
    // Enemy, gives the deployed team the DMG Bonus of the elements it involves
    onKitEvent: (event, { kitEffectState, party }, combatant) => {
      if (
        combatant.constellationCount < CONSTELLATION_2 ||
        !checkHasKitStatus(kitEffectState.effects, combatant.characterId, CONSTELLATION_2_WINDOW_ID)
      )
        return;
      for (const element of getConstellation2Elements(event))
        buffKitTeam(kitEffectState, party, {
          amount: CONSTELLATION_2_DAMAGE_BONUS,
          attribute: ElementDamageBonusAttributeMap[element],
          secondsRemaining: CONSTELLATION_2_BONUS_SECONDS,
          source: CONSTELLATION_2_SOURCE,
        });
    },
    // Tap E starts the window's stance, and the chain plays the white recast whatever the cooldown Tap E set
    skill: {
      onStart: ({ activeCombatant: combatant, kitEffectState }) => {
        enterKitStance(kitEffectState, combatant, recastWindow, windowSeconds);
      },
    },
    // Confirmation of Purity ends Denial of Darkness's black status
    skillChain: [
      {
        onStart: (start) => {
          endWindow(start);
          gainRecastEnergy(start);
          endKitStatus(start.kitEffectState, start.activeCombatant.characterId, BLACK_STATUS_ID);
        },
      },
    ],
  };
};
