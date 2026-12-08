import type { Combatant } from "#src/models/kit/Combatant";
import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitBuff } from "#src/models/kit/KitBuff";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";

import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { KitEffectKind } from "#src/models/kit/KitEffectKind";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { Element } from "#src/models/shared/Element";
import {
  CONSTELLATION_1,
  CONSTELLATION_2,
  CONSTELLATION_4,
  CONSTELLATION_6,
  LINGER_SECONDS,
} from "#src/services/kit/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { castKitShield } from "#src/services/kit/effects/castKitShield";
import { checkIsKitShieldLive } from "#src/services/kit/effects/checkIsKitShieldLive";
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
// The stacks a shield can be made again from, each one made spends one, as gcsim (MIT, v2.47.2) dahlia/burst.go
// Counts them in currentBenisonStacks
const BENISON_AVAILABLE_STATUS_ID = "dahlia-benison-available";
// The shield is made again 26 frames after it breaks, or 31 frames after a stack is gained with no shield up, once
// Favonian Favor has that long left, as gcsim v2.47.2 (MIT) dahlia/burst.go and shield.go give them
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/dahlia/burst.go
const BROKEN_SHIELD_REGENERATION_FRAMES = 26;
const NO_SHIELD_REGENERATION_FRAMES = 31;
// Constellation 2, as gcsim (MIT, v2.47.2) dahlia/cons.go gives it: a shield made from a stack gives the member on the
// Field 25% Shield Strength for 12 seconds, refreshed by the next one
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/dahlia/cons.go
const CONSTELLATION_2_SHIELD_STRENGTH_BONUS = 0.25;
const CONSTELLATION_2_SECONDS = 12;
const CONSTELLATION_2_SOURCE = "dahlia-constellation-2";
// Whether a shield of hers is up, which a regeneration checks both when it is scheduled and when it fires
const checkHasLiveShieldOfHers = (effects: readonly KitEffect[], characterId: number): boolean =>
  effects.some((effect) => checkIsKitShieldLive(effect) && effect.characterId === characterId);
// Dahlia's behaviour: Radiant Psalter places her Hydro shield for the seconds its Favonian Favor holds. Immersive
// Ordinance's Hydro particles, which gcsim gives on an internal cooldown, wait on the particle hook. A broken shield,
// Or a Benison stack gained with none up, is made again from a stack, which the stack then spends. Ascension 4's ATK
// SPD on the active member is not built: gcsim gives it up to 20%, from the Max HP of Dahlia. Constellations 1, 2, 4
// And 6 are built
export const createDahliaKitBehaviour = ({ readParameter, readSeconds }: KitRecordReader): KitBehaviour => {
  const shieldSeconds = readSeconds("radiantPsalterShield");
  const burstShieldFlat = readParameter("radiantPsalterShieldFlatHealth");
  const burstShieldShare = readParameter("radiantPsalterShieldMaxHealthShare");
  const favonianFavorSeconds = readParameter("favonianFavorSeconds");
  // The shield, priced by the caster's Max HP as it stands when it is placed, for the seconds given
  const castRadiantPsalterShield = (context: KitContext, combatant: Combatant, secondsRemaining: number): void => {
    const maxHealth = getKitMaxHealth(
      combatant,
      context.kitEffectState.effects,
      context.party,
      context.characterIdCombatantMap,
    );
    castKitShield(context, combatant.characterId, {
      element: Element.Hydro,
      health: burstShieldShare * maxHealth + burstShieldFlat,
      secondsRemaining,
    });
  };
  // Makes the shield again after its delay, from a Benison stack if Favonian Favor has the delay left, and spends that
  // Stack. It makes none if a shield of hers is up when it fires. From constellation 2, the member on the field gets
  // 25% Shield Strength for 12 seconds
  const regenerateShield = (combatant: Combatant, kitEffectState: KitEffectState, delaySeconds: number): void => {
    const { characterId } = combatant;
    const favonianFavor = findKitStatus(kitEffectState.effects, characterId, FAVONIAN_FAVOR_STATUS_ID);
    const available = findKitStatus(kitEffectState.effects, characterId, BENISON_AVAILABLE_STATUS_ID);
    if (!favonianFavor || !available || (available.stacks ?? 0) <= 0 || favonianFavor.secondsRemaining < delaySeconds)
      return;
    scheduleKitTask(kitEffectState, characterId, delaySeconds, (tick) => {
      const favour = findKitStatus(tick.kitEffectState.effects, characterId, FAVONIAN_FAVOR_STATUS_ID);
      const spent = findKitStatus(tick.kitEffectState.effects, characterId, BENISON_AVAILABLE_STATUS_ID);
      if (!favour || !spent || (spent.stacks ?? 0) <= 0) return;
      if (checkHasLiveShieldOfHers(tick.kitEffectState.effects, characterId)) return;
      spent.stacks = (spent.stacks ?? 0) - 1;
      castRadiantPsalterShield(tick, combatant, favour.secondsRemaining);
      if (combatant.constellationCount < CONSTELLATION_2) return;
      buffKitMember(tick.kitEffectState, tick.activeCombatant.characterId, {
        amount: CONSTELLATION_2_SHIELD_STRENGTH_BONUS,
        attribute: Attribute.ShieldStrength,
        secondsRemaining: CONSTELLATION_2_SECONDS,
        source: CONSTELLATION_2_SOURCE,
      });
    });
  };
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
          castRadiantPsalterShield(tick, combatant, favonianFavorDuration);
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
          addKitStatus(tick.kitEffectState, combatant.characterId, {
            id: BENISON_AVAILABLE_STATUS_ID,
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
      // A shield of hers that a strike breaks is made again from a stack, 26 frames on
      if (
        event.kind === KitEventKind.ShieldAbsorbed &&
        event.characterId === combatant.characterId &&
        event.health <= 0
      ) {
        regenerateShield(combatant, kitEffectState, toKitSeconds(BROKEN_SHIELD_REGENERATION_FRAMES));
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
      const available = findKitStatus(effects, characterId, BENISON_AVAILABLE_STATUS_ID);
      if (
        !findKitStatus(effects, characterId, FAVONIAN_FAVOR_STATUS_ID) ||
        !generated ||
        !hits ||
        !available ||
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
      available.stacks = (available.stacks ?? 0) + 1;
      // Constellation 1, Infallible Procession: each Benison stack Dahlia gains returns 2.5 Energy, as the wiki's
      // Constellation page gives it
      if (combatant.constellationCount >= CONSTELLATION_1)
        gainPartyMemberEnergy(party, combatant, INFALLIBLE_PROCESSION_ENERGY);
      // With no shield of hers up, a new stack makes one 31 frames on
      if (!checkHasLiveShieldOfHers(kitEffectState.effects, characterId))
        regenerateShield(combatant, kitEffectState, toKitSeconds(NO_SHIELD_REGENERATION_FRAMES));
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
