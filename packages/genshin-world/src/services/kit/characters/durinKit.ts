import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";

import { AttackTag } from "#src/models/combat/AttackTag";
import { createDragonOnStart } from "#src/services/kit/characters/durin/createDragonOnStart";
import { endWindow } from "#src/services/kit/characters/durin/endWindow";
import { CONSTELLATION_6 } from "#src/services/kit/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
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
// Durin's behaviour: Tap E opens the window's stance, whose normal attack is Denial of Darkness, the black recast, and
// Whose skill press is the chain's Confirmation of Purity, the white recast, each recast ending the window and giving
// The skill's energy. Denial of Darkness sets the burst to its black variant, As the Stars Smolder, until Confirmation
// Of Purity ends it, and each burst casts its Dragon on its target. Not built yet: his passives and most
// Constellations, which read the burst's state and the Burning and Pyro reactions the framework does not price for a
// Passive yet, and
// The Pyro particles of his recasts, which need a particle a hit drops with its own delay and internal cooldown, which
// No hook gives a kit yet Constellation 1 needs the burst's Principle of Purity and As the Stars Smolder states to
// Change what the burst does Constellation 2 needs the Vaporize, Melt, Burning and Pyro reactions of nearby members,
// Which the kit does not price Constellation 4 needs the Cycle of Enlightenment's consuming effects and the burst's 40%
// DMG, neither built. Constellation 6's 30% DEF ignore is built, and its two states' effects are not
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
    burst: { onStart: createDragonOnStart(readHits("whiteDragonTicks")) },
    getStrikeDefenceIgnored: ({ attackTag, combatant }) =>
      combatant.constellationCount >= CONSTELLATION_6 && attackTag === AttackTag.ElementalBurst
        ? CONSTELLATION_6_DEFENCE_IGNORED
        : 0,
    burstVariant: {
      checkIsActive: ({ activeCombatant: combatant, kitEffectState }) =>
        checkHasKitStatus(kitEffectState.effects, combatant.characterId, BLACK_STATUS_ID),
      onStart: createDragonOnStart(readHits("blackDragonTicks")),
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
