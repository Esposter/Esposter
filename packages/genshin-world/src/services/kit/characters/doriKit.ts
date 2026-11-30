import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";

import { AttackTag } from "#src/models/combat/AttackTag";
import { CONSTELLATION_1 } from "#src/services/kit/constants";
import { createAheadBody } from "#src/services/kit/createAheadBody";
import { castKitField } from "#src/services/kit/effects/castKitField";
import { castKitSummon } from "#src/services/kit/effects/castKitSummon";

// Measured: gcsim v2.47.2 (MIT) dori/burst.go line 43, the Connector's ticks each reaching the enemies in a circle
// Of radius 10, five metres ahead of the body. The ticks run to the last past the table's 12 seconds, as gcsim runs
// Them https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/dori/burst.go
const CONNECTOR_FIELD_RADIUS = 10;
const CONNECTOR_AHEAD_METRES = 5;

export const DORI_CHARACTER_ID = 10_000_068;
// Dori's behaviour: Alcazarzaray's Exactitude casts the Connector's field ahead of her, each of whose ticks strikes as
// A summon from where it was cast. Her healing, energy regeneration, self-infusion and passives are not built: the
// Healing and energy wait on a field that heals on its own clock, and the self-infusion and the passives wait on hooks
// The kit does not yet offer
// Constellation 2 needs the Jinni's healing and its Toop shot, which wait on the Jinni's own clock to heal
// Constellation 4 needs the buffs on the Jinni's connected member by its HP and Energy, which wait on the same healing
// Constellation 6 needs Spirit-Warding Lamp's Electro infusion and Troubleshooter Cannon's shots, which are not built
export const createDoriKitBehaviour = ({ kit, readHit, readSeconds }: KitRecordReader): KitBehaviour => {
  const connector = readHit("connector");
  const connectorFirstTickSeconds = readSeconds("connectorFirstTick");
  const connectorTickIntervalSeconds = readSeconds("connectorTickInterval");
  const connectorSeconds = readSeconds("connector");
  // The skill's last hit is its After-Sales Service Round's second, which Constellation 1's extra round lands again
  const afterSalesRound = kit.elementalSkill.hits.at(-1);
  return {
    burst: {
      onStart: ({ activeCombatant: combatant, body, kitEffectState }) => {
        // The connector ticks in the circle five metres ahead of the body, where the burst was cast, and each tick
        // Strikes from that spot whatever the body does after
        const spot = createAheadBody(body, CONNECTOR_AHEAD_METRES);
        castKitField(kitEffectState, combatant.characterId, spot.position, {
          nextTickSeconds: connectorFirstTickSeconds,
          onTick: ({ kitEffectState: tickEffectState }) => {
            castKitSummon(tickEffectState, spot, combatant, [connector], { attackTag: AttackTag.ElementalBurst });
          },
          radius: CONNECTOR_FIELD_RADIUS,
          secondsRemaining: connectorSeconds,
          tickIntervalSeconds: connectorTickIntervalSeconds,
        });
      },
    },
    // The extra round is cast from the skill's spot as the press starts, as the skill's own rounds land from it
    skill: {
      onStart: ({ activeCombatant: combatant, body, kitEffectState }) => {
        // Constellation 1 raises the After-Sales Service Rounds by one, as gcsim (MIT) dori/cons.go's c1 does
        if (afterSalesRound && combatant.constellationCount >= CONSTELLATION_1)
          castKitSummon(kitEffectState, body, combatant, [afterSalesRound], { attackTag: AttackTag.ElementalSkill });
      },
    },
  };
};
