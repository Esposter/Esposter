import type { Artifact } from "#src/models/artifact/Artifact";
import type { ArtifactRarityData } from "#src/models/artifact/ArtifactRarityData";
import type { TrialReliquary } from "#src/models/trial/TrialReliquary";

import { getArtifactExperienceToLevel } from "#src/services/artifact/getArtifactExperienceToLevel";
import { getArtifactRarityData } from "#src/services/artifact/getArtifactRarityData";

// A trial's reliquary as the artifact it is worn as: unlocked, with the EXP its level has cost to reach
export const toTrialArtifact = (
  reliquary: TrialReliquary,
  artifactRarityDataMap: ReadonlyMap<number, ArtifactRarityData>,
): Artifact => {
  const rarityData = getArtifactRarityData(artifactRarityDataMap, reliquary.rarity);
  return {
    experience: getArtifactExperienceToLevel(rarityData, reliquary.level),
    isLocked: false,
    itemId: reliquary.id,
    level: reliquary.level,
    mainAffix: reliquary.mainAffix,
    minorAffixes: reliquary.minorAffixes,
    rarity: reliquary.rarity,
    setId: reliquary.setId,
    slot: reliquary.slot,
  };
};
