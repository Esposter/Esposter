import type { HeatSource } from "#src/models/sheerCold/HeatSource";
import type { SheerCold } from "#src/models/sheerCold/SheerCold";
import type { SheerColdStep } from "#src/models/sheerCold/SheerColdStep";
import type { Catalogue } from "#src/models/world/Catalogue";
import type { LocomotionPhase } from "genshin-engine";

import { findAreaAt } from "#src/services/map/findAreaAt";
import { checkIsHeatedBy } from "#src/services/sheerCold/checkIsHeatedBy";
import { checkIsSheerColdArea } from "#src/services/sheerCold/checkIsSheerColdArea";
import { getSheerColdDamage } from "#src/services/sheerCold/getSheerColdDamage";
import { stepSheerCold } from "#src/services/sheerCold/stepSheerCold";
import { createRecheckDueCheck } from "#src/services/world/createRecheckDueCheck";
import { useLoop } from "@tresjs/core";
import { LocomotionState, WeatherKind } from "genshin-engine";
import { shallowRef } from "vue";

// The Sheer Cold gauge of the character, stepped each frame: the subzero climate of the area the character stands in
// Fills it, a lit heat source near it drains it wherever it stands, and swimming or a snowstorm fills it faster, and an
// Anti-cold holds the fill down. Full, it hands each interval's damage to onDamage. Each input is read through its
// Getter every frame, and a missing phase or position means no step. Max HP is read only when an interval's damage
// Is due, since building it is the costly read, and a member with none takes no damage. The area is rechecked only
// Once the character has moved a stretch, as an area's weather is. The gauge's value is returned
export const useSheerCold = (
  catalogue: Catalogue,
  getPhase: () => LocomotionPhase | undefined,
  getMaxHealth: () => number | undefined,
  getPosition: () => { x: number; z: number } | undefined,
  getHeatSources: () => readonly HeatSource[],
  getAntiColdRatio: () => number,
  getWeather: () => WeatherKind,
  onDamage: (damage: number) => void,
) => {
  const { onBeforeRender } = useLoop();
  const value = shallowRef(0);
  const sheerCold: SheerCold = { damageSeconds: 0, value: 0 };
  // Written in place each frame, as stepSheerCold writes the gauge, so a step allocates nothing
  const step: SheerColdStep = {
    antiColdRatio: 0,
    isHeated: false,
    isInCold: false,
    isSnowstorm: false,
    isSwimming: false,
  };
  const checkIsRecheckDue = createRecheckDueCheck();
  let isInCold = false;

  onBeforeRender(({ delta }) => {
    const phase = getPhase();
    const position = getPosition();
    if (!phase || !position) return;
    const { x, z } = position;
    if (checkIsRecheckDue(x, z)) isInCold = checkIsSheerColdArea(findAreaAt(catalogue, x, z));
    step.antiColdRatio = getAntiColdRatio();
    step.isHeated = checkIsHeatedBy(x, z, getHeatSources());
    step.isInCold = isInCold;
    step.isSnowstorm = getWeather() === WeatherKind.Snowstorm;
    step.isSwimming = phase.state === LocomotionState.Swim || phase.state === LocomotionState.SwimDash;
    const intervals = stepSheerCold(sheerCold, step, delta);
    value.value = sheerCold.value;
    if (intervals === 0) return;
    const maxHealth = getMaxHealth();
    if (maxHealth !== undefined) onDamage(getSheerColdDamage(intervals, maxHealth));
  });

  return value;
};
