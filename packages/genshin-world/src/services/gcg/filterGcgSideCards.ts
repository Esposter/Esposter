import type { GcgSideState } from "#src/models/gcg/GcgSideState";
import type { GcgZoneCard } from "#src/models/gcg/GcgZoneCard";

export const filterGcgSideCards = (side: GcgSideState, keep: (zoneCard: GcgZoneCard) => boolean): void => {
  side.supports = side.supports.filter((zoneCard) => keep(zoneCard));
  side.summons = side.summons.filter((zoneCard) => keep(zoneCard));
  side.onstages = side.onstages.filter((zoneCard) => keep(zoneCard));
  for (const character of side.characters) {
    character.equipments = character.equipments.filter((zoneCard) => keep(zoneCard));
    character.statuses = character.statuses.filter((zoneCard) => keep(zoneCard));
  }
};
