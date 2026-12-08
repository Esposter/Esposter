import type { JahodaRobotSettings } from "#src/models/kit/characters/jahoda/JahodaRobotSettings";
import type { Combatant } from "#src/models/kit/Combatant";
import type { KitContext } from "#src/models/kit/KitContext";

import { strikeNearest } from "#src/services/kit/characters/jahoda/strikeNearest";
import { checkIsInAttackArea } from "#src/services/kit/checkIsInAttackArea";
import { createKitBody } from "#src/services/kit/createKitBody";
import { schedulePeriodicKitTask } from "#src/services/kit/effects/schedulePeriodicKitTask";
import { findAbsorbedElement } from "#src/services/kit/findAbsorbedElement";
import { gainPartyMemberEnergy } from "#src/services/party/gainPartyMemberEnergy";

// The robots are Jahoda's burst's. Constellations 2 and 4 reach them through their settings, as Ascension 1 does, and
// Constellations 1 and 6 act on the Meowball and the flask, which jahodaKit.ts builds
// Starts each robot's checks for an aura at the burst's cast, which the burst's seconds end. A robot checks until it
// Absorbs one, the one its circle holds with the highest priority, and never checks again after
export const startJahodaRobots = (
  context: KitContext,
  combatant: Combatant,
  burstSeconds: number,
  settings: JahodaRobotSettings,
): void => {
  const { characterId } = combatant;
  for (let robotIndex = 0; robotIndex < settings.robotCount; robotIndex++) {
    const absorbFirstSeconds = settings.absorbFirstSeconds + robotIndex * settings.absorbSpacingSeconds;
    let isAbsorbed = false;
    schedulePeriodicKitTask(
      context.kitEffectState,
      characterId,
      { firstSeconds: absorbFirstSeconds, intervalSeconds: settings.absorbIntervalSeconds, untilSeconds: burstSeconds },
      (checkContext, tickIndex) => {
        if (isAbsorbed) return;
        const { body, enemyMap } = checkContext;
        const reachedEnemies = [...enemyMap.values()].filter((enemy) =>
          checkIsInAttackArea(settings.absorbArea, createKitBody(body.position), enemy),
        );
        const element = findAbsorbedElement(reachedEnemies);
        if (element === undefined) return;
        isAbsorbed = true;
        if (settings.absorbEnergy > 0) gainPartyMemberEnergy(checkContext.party, combatant, settings.absorbEnergy);
        // The absorb happens on this check, so the strikes run out with the burst, from the absorb's own seconds
        const absorbSeconds = absorbFirstSeconds + tickIndex * settings.absorbIntervalSeconds;
        schedulePeriodicKitTask(
          checkContext.kitEffectState,
          characterId,
          {
            firstSeconds: settings.strikeFirstSeconds,
            intervalSeconds: settings.strikeIntervalSeconds,
            untilSeconds: burstSeconds - absorbSeconds,
          },
          (strikeContext) => {
            strikeNearest(strikeContext, combatant, element, settings);
          },
        );
      },
    );
  }
};
