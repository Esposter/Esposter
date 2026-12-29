import type { DrawnScene } from "#src/models/genshinAssets/scene/DrawnScene";

import { getNameHash } from "#src/services/genshinAssets/shared/getNameHash";
import { getOrCreate } from "@esposter/shared";

// The material index of values a placement sets on every material of its renderer
const EVERY_MATERIAL = -1;
// How near two values are one, as a share of the larger past one: wider than what a float saved in a table loses of one
// Written out, which grows with the value
const SAME_VALUE = 1e-6;
const checkIsSame = (held: number | readonly number[], value: number | readonly number[]): boolean => {
  const [heldNumbers, numbers] = [held, value].map((side) => [side].flat());
  return (
    numbers?.every((number, index) => {
      const heldNumber = heldNumbers?.[index] ?? 0;
      return (
        number === heldNumber ||
        Math.abs(number - heldNumber) < SAME_VALUE * Math.max(1, Math.abs(number), Math.abs(heldNumber))
      );
    }) ?? false
  );
};
// The values a material holds that others set anew, by its own names for them: each other set names a property by its
// Hash, so one the material does not hold is never read, and one set to what it holds is no change
const selectValues = <TValue extends number | readonly number[]>(
  held: Readonly<Record<string, TValue>>,
  overrides: readonly Readonly<Record<string, TValue>>[],
): Record<string, TValue> =>
  Object.fromEntries(
    Object.entries(held).flatMap(([name, heldValue]) => {
      const hash = String(getNameHash(name));
      const value = overrides.findLast((override) => hash in override)?.[hash];
      return value === undefined || checkIsSame(heldValue, value) ? [] : [[name, value]];
    }),
  );
// A drawn scene with each placement drawn in materials of its own where it sets values over its prefab's
// (`PlacementValues`): the same material with those values in it, under its name and a number, and one for every
// Placement that sets the same. So whatever reads a placement's material reads what the game draws there
export const applyPlacementValues = ({ materials, placements }: DrawnScene): DrawnScene => {
  const placedMaterials = { ...materials };
  const keyNameMap = new Map<string, string>();
  return {
    materials: placedMaterials,
    placements: placements.map((placement) => {
      const { materials: names, values } = placement;
      if (!values) return placement;
      return {
        ...placement,
        materials: names.map((name, index) => {
          const material = materials[name];
          if (!material) return name;
          const ownValues = values.filter(
            ({ materialIndex }) => materialIndex === EVERY_MATERIAL || materialIndex === index,
          );
          const colors = selectValues(
            material.colors,
            ownValues.map((value) => value.colors),
          );
          const floats = selectValues(
            material.floats,
            ownValues.map((value) => value.floats),
          );
          if (Object.keys(colors).length + Object.keys(floats).length === 0) return name;
          return getOrCreate(keyNameMap, JSON.stringify([name, colors, floats]), () => {
            const placedName = `${name}#${keyNameMap.size + 1}`;
            placedMaterials[placedName] = {
              ...material,
              colors: { ...material.colors, ...colors },
              floats: { ...material.floats, ...floats },
              name: placedName,
            };
            return placedName;
          });
        }),
      };
    }),
  };
};
