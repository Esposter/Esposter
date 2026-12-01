import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";

import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { ASCENSION_1, CONSTELLATION_4 } from "#src/services/kit/constants";
import { createAheadBody } from "#src/services/kit/createAheadBody";
import { createConstellationSkillChargeBonus } from "#src/services/kit/createConstellationSkillChargeBonus";
import { buffKitTeam } from "#src/services/kit/effects/buffKitTeam";
import { castKitField } from "#src/services/kit/effects/castKitField";
import { castKitSummon } from "#src/services/kit/effects/castKitSummon";
import { getDeployedCombatants } from "#src/services/party/getDeployedCombatants";

const SYNERGY_ATTACK_BONUS = 0.08;
const SYNERGY_ATTACK_BONUS_PER_EXTRA_TYPE = 0.04;
const SYNERGY_SECONDS = 10;

export const LYNETTE_CHARACTER_ID = 10_000_083;
// Lynette's behaviour: Magic Trick: Astonishing Shift casts the Bogglecat Box ahead of the body, which strikes round
// Its place on each tick, wherever the body stands. Not built yet: Hold E, its Shadowsign and release strike, which
// Hold for as long as the press is held, and its aligned attack, whose Surging Blade lands only off a ten-second
// Cooldown, both of which need a hold whose hit lands at its held time and a conditional hit. The Bogglecat Box's vivid
// Shots, which absorb the Cryo, Pyro, Hydro and Electro of an enemy hit and set it off, and its absorb check, and her
// Heal and HP drain on enigmatic Feint, which read her own HP. Sophisticated Synergy is built from Ascension 1; her
// Ascension 4 passive and constellations 1, 2 and 6 are not built, and Constellation 4 adds a skill charge
// Constellation 1 needs Enigma Thrust's Shadowsign hit and the vortex it makes, which Hold E does not build
// Constellation 2 needs the Bogglecat Box's Vivid Shots, which the kit does not build
// Constellation 6 needs Enigma Thrust's Anemo infusion and DMG Bonus, which Hold E does not build
export const createLynetteKitBehaviour = ({ readHit, readParameter, readSeconds }: KitRecordReader): KitBehaviour => {
  // The Bogglecat Box stands this many metres ahead of the body, as gcsim (MIT) lynette/bogglecatbox.go sets it
  const bogglecatBoxOffsetMetres = readParameter("bogglecatBoxOffsetMetres");
  const bogglecatTick = readHit("bogglecatTick");
  const bogglecatFirstTickSeconds = readSeconds("bogglecatFirstTick");
  const bogglecatTickIntervalSeconds = readSeconds("bogglecatTickInterval");
  const bogglecatBoxSeconds = readSeconds("bogglecatBoxDuration");
  return {
    burst: {
      // Each tick strikes from the box's place, which holds as the burst starts
      onStart: ({ activeCombatant: combatant, body, characterIdCombatantMap, kitEffectState, party }) => {
        // Sophisticated Synergy, Lynette's Ascension 1 passive as gcsim v2.47.2 (MIT) lynette/asc.go gives it: Magic
        // Trick gives the team 8% ATK for one Elemental Type in the party, 4% more for each further type.
        // The buff lasts 10 seconds from the cast.
        // https://github.com/genshinsim/gcsim/tree/v2.47.2/internal/characters/lynette
        if (combatant.ascension >= ASCENSION_1) {
          const elementTypeCount = new Set(
            getDeployedCombatants(party, characterIdCombatantMap).flatMap(({ element }) =>
              element === undefined ? [] : [element],
            ),
          ).size;
          buffKitTeam(kitEffectState, party, {
            amount: SYNERGY_ATTACK_BONUS + (elementTypeCount - 1) * SYNERGY_ATTACK_BONUS_PER_EXTRA_TYPE,
            attribute: Attribute.AttackPercent,
            secondsRemaining: SYNERGY_SECONDS,
            source: "lynette-sophisticated-synergy",
          });
        }
        const box = createAheadBody(body, bogglecatBoxOffsetMetres);
        castKitField(kitEffectState, combatant.characterId, box.position, {
          nextTickSeconds: bogglecatFirstTickSeconds,
          onTick: ({ kitEffectState: tickKitEffectState }) => {
            castKitSummon(tickKitEffectState, box, combatant, [bogglecatTick], { attackTag: AttackTag.ElementalBurst });
          },
          secondsRemaining: bogglecatBoxSeconds,
          tickIntervalSeconds: bogglecatTickIntervalSeconds,
        });
      },
    },
    getSkillChargeBonus: createConstellationSkillChargeBonus(CONSTELLATION_4),
  };
};
