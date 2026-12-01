import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";
import type { Element } from "#src/models/shared/Element";

// A field card that adds its bonus to the DMG of either of its two elements, and spends a usage each time it does
export const createGcgElementBonusCard = ({
  bonus,
  elements,
  initialUsages,
  maxUsages,
}: {
  bonus: number;
  elements: readonly [Element, Element];
  initialUsages: number;
  maxUsages: number;
}): GcgCardModule => ({
  initialUsages,
  maxUsages,
  modifyDamageDealt: (_context, damage, zoneCard) => {
    if (damage.damageType !== elements[0] && damage.damageType !== elements[1]) return damage;
    zoneCard.usages -= 1;
    return { ...damage, value: damage.value + bonus };
  },
});
