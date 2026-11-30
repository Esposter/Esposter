import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";

import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { addConstellation2Stack } from "#src/services/kit/characters/ororon/addConstellation2Stack";
import {
  ASCENSION_4,
  ASCENSION_4_SECONDS,
  ASCENSION_4_STATUS_ID,
  CONSTELLATION_2,
  CONSTELLATION_2_SOURCE,
  CONSTELLATION_2_STACK,
  CONSTELLATION_4,
  FIELD_RADIUS,
} from "#src/services/kit/characters/ororon/constants";
import { onKitEvent } from "#src/services/kit/characters/ororon/onKitEvent";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { castKitField } from "#src/services/kit/effects/castKitField";
import { castKitSummon } from "#src/services/kit/effects/castKitSummon";

export const ORORON_CHARACTER_ID = 10_000_105;

// Ororon's behaviour: Dark Voices' Echo casts its soundwave field where he stands, each tick a summon landing the
// Soundwave from where it was cast. Constellations 2 and 4 and Ascension 4 are built. The Spirit Orb's bounce,
// Ascension 1 and Constellations 1 and 6 wait on Hypersense and a chained hit, and Constellation 4's Energy restore on
// The ritual's hit Constellation 1 needs the Spirit Orb's extra bounces and Nighttide, which wait on a chained hit and
// Hypersense Constellation 6 needs the ATK stacks after Hypersense, which wait on Hypersense and a chained hit
export const createOroronKitBehaviour = ({ readHit, readParameter, readSeconds }: KitRecordReader): KitBehaviour => {
  const soundwave = readHit("soundwave", { onStrike: addConstellation2Stack });
  const darkVoicesEchoSeconds = readParameter("darkVoicesEchoSeconds");
  const soundwaveTickSeconds = readSeconds("soundwaveTick");
  // Constellation 4's tick is gcsim's int(60 * c4BurstInterval()), 45 frames at its 0.75 interval (burst.go line 73).
  // Its interval is set at cons.go lines 105 to 109. No line gives the 45 as a literal, since a method call computes it
  const constellation4SoundwaveTickSeconds = readSeconds("constellation4SoundwaveTick");
  return {
    // Constellation 2's bonus starts with the burst, and the ritual's hit and each soundwave's raise it
    burst: {
      hits: [{ onStrike: addConstellation2Stack }],
      onStart: ({ activeCombatant: combatant, body: { facing, height, position }, kitEffectState }) => {
        if (combatant.constellationCount >= CONSTELLATION_2)
          buffKitMember(kitEffectState, combatant.characterId, {
            amount: CONSTELLATION_2_STACK,
            attribute: Attribute.ElectroDamageBonus,
            secondsRemaining: darkVoicesEchoSeconds,
            source: CONSTELLATION_2_SOURCE,
          });
        const tickSeconds =
          combatant.constellationCount >= CONSTELLATION_4 ? constellation4SoundwaveTickSeconds : soundwaveTickSeconds;
        const field = castKitField(kitEffectState, combatant.characterId, position, {
          nextTickSeconds: tickSeconds,
          onTick: ({ kitEffectState: tickEffectState }) => {
            castKitSummon(tickEffectState, { facing, height, position: field.centre }, combatant, [soundwave], {
              attackTag: AttackTag.ElementalBurst,
            });
          },
          radius: FIELD_RADIUS,
          secondsRemaining: darkVoicesEchoSeconds,
          tickIntervalSeconds: tickSeconds,
        });
      },
    },
    onKitEvent,
    // The Spirit Orb's hit sets Ascension 4's energy going
    skill: {
      hits: [
        {
          onStrike: ({ kitEffectState }, { combatant }) => {
            if (combatant.ascension < ASCENSION_4) return;
            addKitStatus(kitEffectState, combatant.characterId, {
              id: ASCENSION_4_STATUS_ID,
              secondsRemaining: ASCENSION_4_SECONDS,
              stacks: 0,
            });
          },
        },
      ],
    },
  };
};
