import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitBuff } from "#src/models/kit/KitBuff";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";

import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { KitEffectKind } from "#src/models/kit/KitEffectKind";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import { CONSTELLATION_1, CONSTELLATION_4, CONSTELLATION_6, LINGER_SECONDS } from "#src/services/kit/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { castKitShield } from "#src/services/kit/effects/castKitShield";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";
import { getKitMaxHealth } from "#src/services/kit/effects/getKitMaxHealth";
import { scheduleKitTask } from "#src/services/kit/effects/scheduleKitTask";
import { startKitCooldown } from "#src/services/kit/effects/startKitCooldown";
import { gainPartyMemberEnergy } from "#src/services/party/gainPartyMemberEnergy";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { toKitSeconds } from "#src/services/shared/toKitSeconds";

export const DAHLIA_CHARACTER_ID = 10_000_115;
const INFALLIBLE_PROCESSION_ENERGY = 2.5;
const FAVONIAN_FAVOR_EXTENSION_SECONDS = 3;
// Benison: a stack comes when his active member hits opponents 4 times with normal attacks during Favonian Favor, up to
// 4 a Favonian Favor, as the wiki's burst page gives it. A counted hit has a 3-frame cooldown before the next one
// Counts, from gcsim's normalAttackStackIcd, as the wiki is silent on it
const BENISON_HITS_PER_STACK = 4;
const BENISON_MAX_STACKS = 4;
const BENISON_HIT_ICD_SECONDS = toKitSeconds(3);
const FAVONIAN_FAVOR_STATUS_ID = "dahlia-favonian-favor";
// Constellation 6, as gcsim (MIT, v2.47.2) dahlia/cons.go quotes its text: the active character under Favonian
// Favor has its ATK SPD raised 10%, and when that character falls it is revived to 100% HP, once every 15 minutes
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/dahlia/cons.go
const CONSTELLATION_6_ATTACK_SPEED_BONUS = 0.1;
const CONSTELLATION_6_ATTACK_SPEED_SOURCE = "dahlia-constellation-6";
const CONSTELLATION_6_REVIVE_ICD_ID = "dahlia-constellation-6-revive-icd";
const CONSTELLATION_6_REVIVE_ICD_SECONDS = 15 * 60;
const CONSTELLATION_6_REVIVED_HEALTH_SHARE = 1;
const BENISON_GENERATED_STATUS_ID = "dahlia-benison-generated";
const BENISON_HITS_STATUS_ID = "dahlia-benison-hits";
const BENISON_HIT_ICD_STATUS_ID = "dahlia-benison-hit-icd";
// Dahlia's behaviour: Radiant Psalter places her Hydro shield for the seconds its Favonian Favor holds. Immersive
// Ordinance's Hydro particles, which gcsim gives on an internal cooldown, wait on the particle hook. Her Benison stacks
// Are counted, and a broken shield is made again from them. That regeneration is not built yet; its two delays are in
// The records: 26 frames after a broken shield, and 31 after a stack is gained with none up (gcsim's burst.go gives
// Them) https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/dahlia/burst.go
// Constellation 2 needs the 25% Shield Strength a consumed Benison stack adds, which waits on that regeneration.
// Ascension 4's ATK SPD on the active member is not built: gcsim gives it up to 20%, from the Max HP of Dahlia.
// Constellations 1, 4 and 6 are built
export const createDahliaKitBehaviour = ({ readParameter, readSeconds }: KitRecordReader): KitBehaviour => {
  const shieldSeconds = readSeconds("radiantPsalterShield");
  const burstShieldFlat = readParameter("radiantPsalterShieldFlatHealth");
  const burstShieldShare = readParameter("radiantPsalterShieldMaxHealthShare");
  const favonianFavorSeconds = readParameter("favonianFavorSeconds");
  return {
    burst: {
      // Radiant Psalter's shield comes its frames in and holds the Favonian Favor's seconds. It is a task, since a
      // Shield is placed when the task runs, and the shield then reads the caster's Max HP as it stands then
      // The Favonian Favor starts with it, and its Benison stacks start from none, as gcsim starts them there
      onStart: ({ activeCombatant: combatant, kitEffectState }) => {
        scheduleKitTask(kitEffectState, combatant.characterId, shieldSeconds, (tick) => {
          // Constellation 4, Collect of the Assembly: the Favonian Favor lasts 3 seconds longer, as the wiki's
          // Constellation page gives it
          const favonianFavorDuration =
            favonianFavorSeconds +
            (combatant.constellationCount >= CONSTELLATION_4 ? FAVONIAN_FAVOR_EXTENSION_SECONDS : 0);
          const maxHealth = getKitMaxHealth(
            combatant,
            tick.kitEffectState.effects,
            tick.party,
            tick.characterIdCombatantMap,
          );
          castKitShield(tick, combatant.characterId, {
            element: Element.Hydro,
            health: burstShieldShare * maxHealth + burstShieldFlat,
            secondsRemaining: favonianFavorDuration,
          });
          addKitStatus(tick.kitEffectState, combatant.characterId, {
            id: FAVONIAN_FAVOR_STATUS_ID,
            secondsRemaining: favonianFavorDuration,
          });
          addKitStatus(tick.kitEffectState, combatant.characterId, {
            id: BENISON_GENERATED_STATUS_ID,
            secondsRemaining: favonianFavorDuration,
            stacks: 0,
          });
          addKitStatus(tick.kitEffectState, combatant.characterId, {
            id: BENISON_HITS_STATUS_ID,
            secondsRemaining: favonianFavorDuration,
            stacks: 0,
          });
        });
      },
    },
    // A normal attack hit by the active member counts toward a Benison stack while Favonian Favor holds
    // Each stack gained returns Constellation 1's Energy
    onKitEvent: (event, { activeCombatant, kitEffectState, party }, combatant) => {
      // Constellation 6: the active member under Favonian Favor, once it falls, is revived to 100% HP, once every 15
      // Minutes
      if (
        event.kind === KitEventKind.HealthChanged &&
        event.isFall === true &&
        event.characterId === activeCombatant.characterId &&
        combatant.constellationCount >= CONSTELLATION_6 &&
        findKitStatus(kitEffectState.effects, combatant.characterId, FAVONIAN_FAVOR_STATUS_ID) !== undefined &&
        startKitCooldown(
          kitEffectState,
          combatant.characterId,
          CONSTELLATION_6_REVIVE_ICD_ID,
          CONSTELLATION_6_REVIVE_ICD_SECONDS,
        )
      ) {
        getPartyMember(party, event.characterId).healthShare = CONSTELLATION_6_REVIVED_HEALTH_SHARE;
        party.step.fallSecondsRemaining = 0;
        return;
      }
      if (
        event.kind !== KitEventKind.EnemyHit ||
        event.attackTag !== AttackTag.NormalAttack ||
        event.striker.characterId !== activeCombatant.characterId
      )
        return;
      const { characterId } = combatant;
      const { effects } = kitEffectState;
      const generated = findKitStatus(effects, characterId, BENISON_GENERATED_STATUS_ID);
      const hits = findKitStatus(effects, characterId, BENISON_HITS_STATUS_ID);
      if (
        !findKitStatus(effects, characterId, FAVONIAN_FAVOR_STATUS_ID) ||
        !generated ||
        !hits ||
        (generated.stacks ?? 0) >= BENISON_MAX_STACKS ||
        findKitStatus(effects, characterId, BENISON_HIT_ICD_STATUS_ID)
      )
        return;
      addKitStatus(kitEffectState, characterId, {
        id: BENISON_HIT_ICD_STATUS_ID,
        secondsRemaining: BENISON_HIT_ICD_SECONDS,
      });
      hits.stacks = (hits.stacks ?? 0) + 1;
      if (hits.stacks < BENISON_HITS_PER_STACK) return;
      hits.stacks = 0;
      generated.stacks = (generated.stacks ?? 0) + 1;
      // Constellation 1, Infallible Procession: each Benison stack Dahlia gains returns 2.5 Energy, as the wiki's
      // Constellation page gives it
      if (combatant.constellationCount >= CONSTELLATION_1)
        gainPartyMemberEnergy(party, combatant, INFALLIBLE_PROCESSION_ENERGY);
    },
    // Constellation 6: the active member under Favonian Favor has its Normal Attack SPD raised by a buff, renewed each
    // Step the favour holds, so it ends a moment after a swap or the favour's end
    onStep: ({ activeCombatant, kitEffectState }, combatant) => {
      if (
        combatant.constellationCount < CONSTELLATION_6 ||
        findKitStatus(kitEffectState.effects, combatant.characterId, FAVONIAN_FAVOR_STATUS_ID) === undefined
      )
        return;
      const speedBuff = kitEffectState.effects.find(
        (effect): effect is KitBuff =>
          effect.kind === KitEffectKind.Buff &&
          effect.characterId === activeCombatant.characterId &&
          effect.source === CONSTELLATION_6_ATTACK_SPEED_SOURCE,
      );
      if (speedBuff) speedBuff.secondsRemaining = LINGER_SECONDS;
      else
        buffKitMember(kitEffectState, activeCombatant.characterId, {
          amount: CONSTELLATION_6_ATTACK_SPEED_BONUS,
          attribute: Attribute.NormalAttackSpeed,
          secondsRemaining: LINGER_SECONDS,
          source: CONSTELLATION_6_ATTACK_SPEED_SOURCE,
        });
    },
  };
};
