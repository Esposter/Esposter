import type { ArtifactDropTables } from "#src/models/chest/ArtifactDropTables";
import type { DroppedItem } from "#src/models/enemy/DroppedItem";
import type { ReliquarySetData } from "#src/models/reliquary/ReliquarySetData";

import { drawSetArtifact } from "#src/services/artifact/drawSetArtifact";
import {
  CHEST_HIGH_RARITY_ARTIFACT_SET_IDS,
  CHEST_HIGH_RARITY_ARTIFACT_STARS,
  CHEST_LOW_RARITY_ARTIFACT_STARS,
} from "#src/services/chest/constants";
import { takeRandom } from "@esposter/shared";

// One artifact of the sets a pool names, rolled as the game drops one. Its set is drawn evenly among those the
// Reliquary tables hold, its slot evenly among the five and its stars evenly among those its set gives, and the
// Artifact is rolled at them (see drawArtifactPiece). The wiki gives no chance of the set, the slot or the stars, so
// Those draws are provisional
export const rollArtifactDrop = (
  artifactSets: readonly ReliquarySetData[],
  random: () => number,
  tables: Pick<ArtifactDropTables, "artifactMainAffixPools" | "artifactRarityDataMap">,
): DroppedItem[] => {
  if (artifactSets.length === 0) return [];
  const set = takeRandom(artifactSets, random);
  const stars = CHEST_HIGH_RARITY_ARTIFACT_SET_IDS.includes(set.id)
    ? CHEST_HIGH_RARITY_ARTIFACT_STARS
    : CHEST_LOW_RARITY_ARTIFACT_STARS;
  const rarity = takeRandom(stars, random);
  return [drawSetArtifact(set, rarity, random, tables)];
};
