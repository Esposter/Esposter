import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";

import { Attribute } from "#src/models/character/Attribute";
import { ASCENSION_4, CONSTELLATION_4, CONSTELLATION_6 } from "#src/services/kit/constants";
import { createConstellationSkillChargeBonus } from "#src/services/kit/createConstellationSkillChargeBonus";
import { buffKitTeam } from "#src/services/kit/effects/buffKitTeam";
import { elementalMasteryMultiplier } from "#src/services/kit/elementalMasteryMultiplier";

export const LAN_YAN_CHARACTER_ID = 10_000_108;
const CONSTELLATION_4_ELEMENTAL_MASTERY = 60;
const CONSTELLATION_4_SECONDS = 12;
const CONSTELLATION_4_SOURCE = "lanyan-c4";
const LUSTROUS_MOONRISE_ELEMENTAL_MASTERY_SHARE = 7.74;
// Lan Yan's behaviour: from Constellation 4, Lustrous Moonrise's cast gives the deployed team its Elemental Mastery.
// Not built: the Swallow-Wisp Pinion Dance's press, which sets a shield going that absorbs the element it finds on the
// Enemy it detects, and its Feathermoon Rings, which play in place of her attacks for 66 frames from that detect. The
// Rings wait on a stance's attack tags, and the shield on the hook that absorbs an element from the field, so the press
// Deals nothing until then. Constellation 1 needs the Feathermoon Ring that the Elemental Absorption makes, and
// Constellation 2 needs the Swallow-Wisp Shield's restores on her party's normal attacks, which the kit does not build.
// Skyfeather Evil-Subduing Charm is built from Ascension 4 on Lustrous Moonrise, and its Swallow-Wisp Pinion Dance part
// Waits with the press
export const createLanYanKitBehaviour = ({ kit }: KitRecordReader): KitBehaviour => ({
  burst: {
    hits: kit.elementalBurst.hits.map(() => ({
      // Skyfeather Evil-Subduing Charm, Lan Yan's Ascension 4 passive: each hit of Lustrous Moonrise adds 774% of her
      // Elemental Mastery as flat damage, as gcsim v2.47.2 (MIT) lanyan/burst.go gives it
      // https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/lanyan/burst.go
      additiveBaseDamageBonus: (striker) =>
        striker.ascension < ASCENSION_4
          ? 0
          : elementalMasteryMultiplier(striker, LUSTROUS_MOONRISE_ELEMENTAL_MASTERY_SHARE),
    })),
    onStart: ({ activeCombatant: combatant, kitEffectState, party }) => {
      // Constellation 4 adds 60 Elemental
      // Mastery to each member of the deployed team for 12 seconds as the burst is cast, As gcsim
      // (MIT) lanyan/cons.go gives it
      // https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/lanyan/cons.go
      if (combatant.constellationCount < CONSTELLATION_4) return;
      buffKitTeam(kitEffectState, party, {
        amount: CONSTELLATION_4_ELEMENTAL_MASTERY,
        attribute: Attribute.ElementalMastery,
        secondsRemaining: CONSTELLATION_4_SECONDS,
        source: CONSTELLATION_4_SOURCE,
      });
    },
  },
  // Constellation 6 gives the skill one more charge
  getSkillChargeBonus: createConstellationSkillChargeBonus(CONSTELLATION_6),
});
