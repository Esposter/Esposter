import type { KitEffect } from "#src/models/kit/KitEffect";

// Whether an effect restarts an earlier one: a buff, an infusion, a status or a stance of the same kind on the same
// Character, and for a buff the same attribute from the same source, for an infusion the same element, for a status the
// Same id, And for an element's CRIT DMG the same character, element and source. An anti-cold is restarted by the next,
// As the team holds one. A field its character casts again under the same name restarts it, as the game does, unless it
// Is stacked, several standing Under one name as gcsim keeps each one. A field with no name, a bubble and a summon are
// Never restarted, as each one is its own
export const checkIsRestartedBy = (earlier: KitEffect, effect: KitEffect): boolean => {
  if (earlier.kind === "buff" && effect.kind === "buff")
    return (
      earlier.characterId === effect.characterId &&
      earlier.attribute === effect.attribute &&
      earlier.source === effect.source
    );
  if (earlier.kind === "infusion" && effect.kind === "infusion")
    return earlier.characterId === effect.characterId && earlier.element === effect.element;
  if (earlier.kind === "status" && effect.kind === "status")
    return earlier.characterId === effect.characterId && earlier.id === effect.id;
  if (earlier.kind === "stance" && effect.kind === "stance") return earlier.characterId === effect.characterId;
  if (earlier.kind === "antiCold" && effect.kind === "antiCold") return true;
  if (earlier.kind === "field" && effect.kind === "field")
    return (
      effect.isStacked !== true &&
      earlier.characterId === effect.characterId &&
      earlier.id !== undefined &&
      earlier.id === effect.id
    );
  if (earlier.kind === "elementCriticalDamage" && effect.kind === "elementCriticalDamage")
    return (
      earlier.characterId === effect.characterId &&
      earlier.element === effect.element &&
      earlier.source === effect.source
    );
  return false;
};
