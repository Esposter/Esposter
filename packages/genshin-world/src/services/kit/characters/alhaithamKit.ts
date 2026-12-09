import type { ConstellationBuffs } from "#src/models/kit/characters/alhaitham/ConstellationBuffs";
import type { Combatant } from "#src/models/kit/Combatant";
import type { KitActionBehaviour } from "#src/models/kit/KitActionBehaviour";
import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitBody } from "#src/models/kit/KitBody";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitHitBehaviour } from "#src/models/kit/KitHitBehaviour";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";
import type { KitStrike } from "#src/models/kit/KitStrike";

import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { InternalCooldownTag } from "#src/models/combat/InternalCooldownTag";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { KitPlunge } from "#src/models/kit/record/KitPlunge";
import { addConstellation2Buff } from "#src/services/kit/characters/alhaitham/addConstellation2Buff";
import { addConstellation6Buffs } from "#src/services/kit/characters/alhaitham/addConstellation6Buffs";
import {
  HELD_UNTIL_SWAP_SECONDS,
  MIRROR_DECAY_FIELD_ID,
  MIRROR_REGEN_TASK_ID,
} from "#src/services/kit/characters/alhaitham/constants";
import { findKitField } from "#src/services/kit/characters/alhaitham/findKitField";
import { getMirrorCount } from "#src/services/kit/characters/alhaitham/getMirrorCount";
import { getSkillMirrorGain } from "#src/services/kit/characters/alhaitham/getSkillMirrorGain";
import { setMirrorCount } from "#src/services/kit/characters/alhaitham/setMirrorCount";
import {
  ASCENSION_1,
  ASCENSION_4,
  CONSTELLATION_1,
  CONSTELLATION_2,
  CONSTELLATION_4,
  CONSTELLATION_6,
} from "#src/services/kit/constants";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { castKitField } from "#src/services/kit/effects/castKitField";
import { castKitSummon } from "#src/services/kit/effects/castKitSummon";
import { changeKitSkillCooldown } from "#src/services/kit/effects/changeKitSkillCooldown";
import { scheduleKitTask } from "#src/services/kit/effects/scheduleKitTask";
import { startKitCooldown } from "#src/services/kit/effects/startKitCooldown";
import { elementalMasteryMultiplier } from "#src/services/kit/elementalMasteryMultiplier";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { getDeployedCharacterIds } from "#src/services/party/getDeployedCharacterIds";
import { takeOne } from "@esposter/shared";

const CONSTELLATION_1_CUT_SECONDS = 1.2;
const CONSTELLATION_1_ICD_SECONDS = 1;
const CONSTELLATION_1_ICD_STATUS_ID = "alhaitham-c1-cut-icd";
const PROJECTION_ICD_STATUS_ID = "alhaitham-projection-icd";
const ASCENSION_1_ICD_STATUS_ID = "alhaitham-a1-icd";
const CONSTELLATION_4_LOSS_SOURCE = "alhaitham-c4-loss";
const CONSTELLATION_4_GAIN_SOURCE = "alhaitham-c4-gain";

export const ALHAITHAM_CHARACTER_ID = 10_000_078;
// Alhaitham's behaviour: Universality: An Elaboration on Form's tap and hold and Particular Field: Fetters of Phenomena
// Make the Mirrors, which infuse his attacks with Dendro and decay one at a time, and while he holds any, a hit of his
// Normal attacks, charged attack or plunges sets off a Projection Attack. The burst consumes them for its extra hits.
// Ascension 1 and 4 and Constellations 1, 2, 4 and 6 are built, Constellation 1's cut of Universality's running
// Cooldown on a Projection attack's hit among them, and the low plunge after the hold is not, as a plunge has no
// Variant the skill's hold can set
export const createAlhaithamKitBehaviour = ({
  kit,
  readHits,
  readParameter,
  readSeconds,
  readSecondsList,
}: KitRecordReader): KitBehaviour => {
  const mirrorSecondsList = readSecondsList("universalityMirrorDelays");
  const mirrorDecaySeconds = readSeconds("mirrorDecay");
  const projectionCooldownSeconds = readSeconds("projectionAttackCooldown");
  const burstMirrorRegenSeconds = readSeconds("particularFieldMirrorDelay");
  const projectionElementalMasteryShare = readParameter("projectionAttackElementalMasteryShare");
  const burstElementalMasteryShare = readParameter("particularFieldElementalMasteryShare");
  const skillElementalMasteryShare = readParameter("universalityElementalMasteryShare");
  const mirrorsMax = readParameter("mirrorsMax");
  const burstBaseHitCount = readParameter("burstBaseHitCount");
  const burstHitCountPerMirror = readParameter("burstHitCountPerMirror");
  const ascension1IcdSeconds = readSeconds("ascension1IcdDuration");
  const ascension4DamagePerElementalMastery = readParameter("ascension4DamagePerElementalMastery");
  const ascension4DamageMax = readParameter("ascension4DamageMax");
  const constellation2ElementalMastery = readParameter("constellation2ElementalMastery");
  const constellation2Seconds = readSeconds("constellation2Duration");
  const constellation2StacksMax = readParameter("constellation2StacksMax");
  const constellation4ElementalMasteryPerMirror = readParameter("constellation4ElementalMasteryPerMirror");
  const constellation4DendroDamageBonusPerMirror = readParameter("constellation4DendroDamageBonusPerMirror");
  const constellation4Seconds = readSeconds("constellation4Duration");
  const constellation6CriticalRate = readParameter("constellation6CriticalRate");
  const constellation6CriticalDamage = readParameter("constellation6CriticalDamage");
  const constellation6Seconds = readSeconds("constellation6Duration");
  const constellationBuffs: ConstellationBuffs = {
    constellation2ElementalMastery,
    constellation2Seconds,
    constellation2StacksMax,
    constellation6CriticalDamage,
    constellation6CriticalRate,
    constellation6Seconds,
  };
  // A Projection Attack's hits are those of the Mirrors he holds as it triggers, one, two or three
  // A Projection Attack's hit cuts Universality's running cooldown by Constellation 1's seconds, once a second
  const projectionHitBehaviour: KitHitBehaviour = {
    additiveBaseDamageBonus: (striker) => elementalMasteryMultiplier(striker, projectionElementalMasteryShare),
    onStrike: ({ kitEffectState, party }, { combatant }) => {
      if (combatant.constellationCount < CONSTELLATION_1) return;
      if (
        !startKitCooldown(
          kitEffectState,
          combatant.characterId,
          CONSTELLATION_1_ICD_STATUS_ID,
          CONSTELLATION_1_ICD_SECONDS,
        )
      )
        return;
      changeKitSkillCooldown(party, combatant.characterId, -CONSTELLATION_1_CUT_SECONDS);
    },
  };
  const projectionAttacks = [
    readHits("projectionAttackOneMirror", projectionHitBehaviour),
    readHits("projectionAttackTwoMirrors", projectionHitBehaviour),
    readHits("projectionAttackThreeMirrors", projectionHitBehaviour),
  ];
  // The burst's hits, of which it strikes four plus two per Mirror consumed, each on its hitmark
  const particularFieldHits = readHits("particularFieldHits", {
    additiveBaseDamageBonus: (striker) => elementalMasteryMultiplier(striker, burstElementalMasteryShare),
  });
  // Starts the decay of the Mirrors, one each decay's seconds, or restarts it if one is running, which is gcsim's
  // Chain: a new chain supersedes the one before it, so the one field is moved to its first tick rather than a second
  // Added
  const startMirrorDecay = (kitEffectState: KitEffectState, body: KitBody, combatant: Combatant): void => {
    const { characterId } = combatant;
    const field = findKitField(kitEffectState.effects, MIRROR_DECAY_FIELD_ID);
    if (field) {
      field.nextTickSeconds = mirrorDecaySeconds;
      field.secondsRemaining = HELD_UNTIL_SWAP_SECONDS;
      return;
    }
    castKitField(kitEffectState, characterId, body.position, {
      id: MIRROR_DECAY_FIELD_ID,
      nextTickSeconds: mirrorDecaySeconds,
      onTick: ({ kitEffectState: effectState }) => {
        const count = getMirrorCount(effectState.effects, characterId);
        setMirrorCount(effectState, characterId, count > 1 ? count - 1 : 0);
      },
      secondsRemaining: HELD_UNTIL_SWAP_SECONDS,
      tickIntervalSeconds: mirrorDecaySeconds,
    });
  };
  // Makes Mirrors as gcsim's mirror gain does: a run's first Mirror, or one that overflows past three, starts the
  // Decay, and Constellation 2 and 6 answer each one made
  const gainMirrors = (
    kitEffectState: KitEffectState,
    body: KitBody,
    combatant: Combatant,
    generated: number,
  ): void => {
    if (generated <= 0) return;
    const { characterId, constellationCount } = combatant;
    const count = getMirrorCount(kitEffectState.effects, characterId);
    const total = count + generated;
    if (count === 0 || total > mirrorsMax) startMirrorDecay(kitEffectState, body, combatant);
    setMirrorCount(kitEffectState, characterId, Math.min(total, mirrorsMax));
    if (constellationCount >= CONSTELLATION_2)
      for (let made = 0; made < generated; made++)
        addConstellation2Buff(kitEffectState, characterId, constellationBuffs);
    if (constellationCount >= CONSTELLATION_6 && total > mirrorsMax)
      addConstellation6Buffs(kitEffectState, characterId, total - mirrorsMax, constellationBuffs);
  };
  // A Projection Attack triggers on a normal attack, charged attack or plunge that strikes an enemy. An Ascension 1
  // Charged attack or plunge makes a Mirror first, so the projection counts it, and Projection Attack's own cooldown
  // Holds it to once each 1.6 seconds, as gcsim's projection does
  const triggerProjection = (
    { kitEffectState }: KitContext,
    { body, combatant }: KitStrike,
    isMirrorSource: boolean,
  ): void => {
    const { ascension, characterId } = combatant;
    // Measured: gcsim (MIT) alhaitham/asc.go and cons.go, Ascension 1 makes a Mirror from a charged attack's or a
    // Plunge's hit on an enemy once every 12 seconds, and Ascension 4 raises a Projection Attack's and the burst's DMG
    // By 0.1% per Elemental Mastery, to 100%. Constellation 2 gives 50 Elemental Mastery for 8 seconds for each Mirror
    // Made, up to four, Constellation 4 gives the team 30 Elemental Mastery per Mirror the burst consumed for 15
    // Seconds, and Alhaitham 10% Dendro DMG per Mirror made for as long, and Constellation 6 gives 10% CRIT Rate and
    // 70% CRIT DMG for 6 seconds on each Mirror past three, which each further one extends by 6 seconds
    if (
      isMirrorSource &&
      ascension >= ASCENSION_1 &&
      startKitCooldown(kitEffectState, characterId, ASCENSION_1_ICD_STATUS_ID, ascension1IcdSeconds)
    )
      gainMirrors(kitEffectState, body, combatant, 1);
    const count = getMirrorCount(kitEffectState.effects, characterId);
    if (
      count === 0 ||
      !startKitCooldown(kitEffectState, characterId, PROJECTION_ICD_STATUS_ID, projectionCooldownSeconds)
    )
      return;
    castKitSummon(kitEffectState, body, combatant, takeOne(projectionAttacks, count - 1), {
      attackTag: AttackTag.ElementalSkill,
    });
  };
  const strikeHitBehaviour: KitHitBehaviour = {
    onStrike: (context, strike) => {
      triggerProjection(context, strike, false);
    },
  };
  const mirrorSourceHitBehaviour: KitHitBehaviour = {
    onStrike: (context, strike) => {
      triggerProjection(context, strike, true);
    },
  };
  // The tap's and the hold's hit, with their share of his Elemental Mastery, and the Mirrors each makes its own seconds
  // After the cast
  const createSkillBehaviour = (mirrorSeconds: number): KitActionBehaviour => ({
    hits: [{ additiveBaseDamageBonus: (striker) => elementalMasteryMultiplier(striker, skillElementalMasteryShare) }],
    onStart: ({ activeCombatant: combatant, body, kitEffectState }) => {
      scheduleKitTask(kitEffectState, combatant.characterId, mirrorSeconds, (tick) => {
        gainMirrors(
          tick.kitEffectState,
          body,
          combatant,
          getSkillMirrorGain(tick.kitEffectState.effects, combatant.characterId),
        );
      });
    },
  });

  return {
    burst: {
      onStart: ({ activeCombatant: combatant, body, kitEffectState, party }) => {
        const { characterId, constellationCount } = combatant;
        const consumed = getMirrorCount(kitEffectState.effects, characterId);
        castKitSummon(
          kitEffectState,
          body,
          combatant,
          particularFieldHits.slice(0, burstBaseHitCount + burstHitCountPerMirror * consumed),
          { attackTag: AttackTag.ElementalBurst },
        );
        setMirrorCount(kitEffectState, characterId, 0);
        // Constellation 4's loss is the team's Elemental Mastery for each Mirror consumed, to every member but
        // Alhaitham
        if (constellationCount >= CONSTELLATION_4 && consumed > 0)
          for (const memberId of getDeployedCharacterIds(party)) {
            if (memberId === characterId) continue;
            buffKitMember(kitEffectState, memberId, {
              amount: constellation4ElementalMasteryPerMirror * consumed,
              attribute: Attribute.ElementalMastery,
              secondsRemaining: constellation4Seconds,
              source: CONSTELLATION_4_LOSS_SOURCE,
            });
          }
        // Constellation 6 makes three Mirrors whatever the burst consumed, and the rest are made the regeneration's
        // Seconds on
        const generated = constellationCount >= CONSTELLATION_6 ? mirrorsMax : mirrorsMax - consumed;
        if (generated <= 0) return;
        scheduleKitTask(
          kitEffectState,
          characterId,
          burstMirrorRegenSeconds,
          (tick) => {
            gainMirrors(tick.kitEffectState, body, combatant, generated);
            if (constellationCount >= CONSTELLATION_4)
              buffKitMember(tick.kitEffectState, characterId, {
                amount: constellation4DendroDamageBonusPerMirror * generated,
                attribute: Attribute.DendroDamageBonus,
                secondsRemaining: constellation4Seconds,
                source: CONSTELLATION_4_GAIN_SOURCE,
              });
          },
          { id: MIRROR_REGEN_TASK_ID },
        );
      },
    },
    chargedAttack: { hits: kit.chargedAttack.hits.map(() => mirrorSourceHitBehaviour) },
    getStrikeDamageBonus: ({ combatant, hit }) =>
      combatant.ascension >= ASCENSION_4 &&
      (hit.internalCooldownTag === InternalCooldownTag.ElementalBurst ||
        hit.internalCooldownTag === InternalCooldownTag.ElementalSkill)
        ? Math.min(elementalMasteryMultiplier(combatant, ascension4DamagePerElementalMastery), ascension4DamageMax)
        : 0,
    normalAttacks: kit.normalAttacks.map(({ hits }) => ({ hits: hits.map(() => strikeHitBehaviour) })),
    // Leaving the field clears the Mirrors and the Mirror a rush or a burst has yet to make, as gcsim's swap does
    onKitEvent: (event, { kitEffectState }, combatant) => {
      if (event.kind !== KitEventKind.CharacterSwapped || event.previousCharacterId !== combatant.characterId) return;
      setMirrorCount(kitEffectState, combatant.characterId, 0);
      for (const effect of kitEffectState.effects)
        if (effect.kind === KitEffectKind.Field && effect.id === MIRROR_REGEN_TASK_ID) effect.secondsRemaining = 0;
    },
    plungeCollision: mirrorSourceHitBehaviour,
    plunges: {
      [KitPlunge.High]: { hits: [mirrorSourceHitBehaviour] },
      [KitPlunge.Low]: { hits: [mirrorSourceHitBehaviour] },
    },
    skill: createSkillBehaviour(takeOne(mirrorSecondsList, 0)),
    skillHolds: [createSkillBehaviour(takeOne(mirrorSecondsList, 1))],
  };
};
