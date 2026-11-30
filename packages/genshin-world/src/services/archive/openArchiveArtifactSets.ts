import type { ArchiveProgress } from "#src/models/archive/ArchiveProgress";
import type { Artifact } from "#src/models/artifact/Artifact";
import type { ArtifactSlot } from "#src/models/artifact/ArtifactSlot";
import type { ReliquarySetData } from "#src/models/reliquary/ReliquarySetData";

import { ArchiveSection } from "#src/models/archive/ArchiveSection";
import { openArchiveEntry } from "#src/services/archive/openArchiveEntry";
import { getOrCreate } from "@esposter/shared";

// The progress with the Equipment entry of every set opened once the artifacts held cover as many distinct slots as the
// Set has slots. A set holds a piece for each slot at each rarity and starting count, so its slots are counted
// Once each. A set with no Equipment entry, which is not among the ids given, opens nothing, and the progress it is
// Left as it was when no set opens
export const openArchiveArtifactSets = (
  progress: ArchiveProgress,
  artifacts: readonly Pick<Artifact, "setId" | "slot">[],
  equipmentEntryIds: ReadonlySet<number>,
  reliquarySets: readonly ReliquarySetData[],
): ArchiveProgress => {
  const setSlotCountMap = new Map(
    reliquarySets.map(({ id, pieces }) => [id, new Set(pieces.map(({ slot }) => slot)).size]),
  );
  const setSlotsMap = new Map<number, Set<ArtifactSlot>>();
  for (const { setId, slot } of artifacts) {
    const slots = getOrCreate(setSlotsMap, setId, () => new Set<ArtifactSlot>());
    slots.add(slot);
  }

  let nextProgress = progress;
  for (const [setId, slots] of setSlotsMap) {
    const slotCount = setSlotCountMap.get(setId);
    if (slotCount === undefined || !equipmentEntryIds.has(setId) || slots.size < slotCount) continue;
    nextProgress = openArchiveEntry(nextProgress, ArchiveSection.Equipment, setId);
  }

  return nextProgress;
};
