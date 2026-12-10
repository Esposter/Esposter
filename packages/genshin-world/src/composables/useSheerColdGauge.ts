import type { HeatSource } from "#src/models/sheerCold/HeatSource";
import type { Catalogue } from "#src/models/world/Catalogue";
import type { WorldFrame } from "#src/models/world/WorldFrame";
import type { LocomotionPhase, WeatherKind } from "genshin-engine";
import type { Object3D } from "three";

import { useSheerCold } from "#src/composables/useSheerCold";
import { watch } from "vue";

interface SheerColdGaugeOptions {
  catalogue: Catalogue;
  // The ratio of anti-cold the character on the field holds the gauge's fill down with
  getAntiColdRatio: () => number;
  // The character's body, whose position the gauge is read at, undefined until the body is given
  getCharacterBody: () => Object3D | undefined;
  // The maximum health of the character on the field, which the gauge's damage is a share of, undefined while the
  // Member has no combatant built
  getMaxHealth: () => number | undefined;
  // The locomotion phase of the character on the field, which the gauge reads its swimming off, undefined before the
  // Character is mounted
  getPhase: () => LocomotionPhase | undefined;
  // The weather of the area the camera stands in
  getWeather: () => WeatherKind;
  // The damage of each interval once the gauge is full
  onColdDamage: (damage: number) => void;
  // The gauge's value, emitted each time it changes
  onSheerCold: (value: number) => void;
  onFrame: WorldFrame;
}
// The Sheer Cold gauge of the character on the field, which the HUD reads from the value emitted each change. No
// Campfire is placed in the world yet, so no heat source drains it
export const useSheerColdGauge = ({
  catalogue,
  getAntiColdRatio,
  getCharacterBody,
  getMaxHealth,
  getPhase,
  getWeather,
  onColdDamage,
  onFrame,
  onSheerCold,
}: SheerColdGaugeOptions) => {
  const heatSources: readonly HeatSource[] = [];
  const sheerCold = useSheerCold(
    catalogue,
    getPhase,
    getMaxHealth,
    () => getCharacterBody()?.position,
    () => heatSources,
    getAntiColdRatio,
    getWeather,
    onColdDamage,
    onFrame,
  );
  watch(sheerCold, (value) => {
    onSheerCold(value);
  });
};
