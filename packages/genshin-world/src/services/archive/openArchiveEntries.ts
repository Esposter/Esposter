import type { ArchiveProgress } from "#src/models/archive/ArchiveProgress";
import type { ArchiveSection } from "#src/models/archive/ArchiveSection";
import type { InventoryItem } from "#src/models/inventory/InventoryItem";

import { getItemArchiveSection } from "#src/services/archive/getItemArchiveSection";
import { getOrCreate } from "@esposter/shared";

// The progress with the entries of every item the bag holds opened. An entry is opened the first time its thing is
// Met and stays open, so opening one already held changes nothing. The progress given is left as it was
export const openArchiveEntries = (progress: ArchiveProgress, items: readonly InventoryItem[]): ArchiveProgress => {
  const sectionOpenedIdsMap = new Map<ArchiveSection, Set<number>>(
    Array.from(progress, ([section, openedIds]): [ArchiveSection, Set<number>] => [section, new Set(openedIds)]),
  );
  for (const { definition } of items) {
    const section = getItemArchiveSection(definition.category);
    if (section === undefined) continue;
    const openedIds = getOrCreate(sectionOpenedIdsMap, section, () => new Set<number>());
    openedIds.add(definition.id);
  }

  return sectionOpenedIdsMap;
};
