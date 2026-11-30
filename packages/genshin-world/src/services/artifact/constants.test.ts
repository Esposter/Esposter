import type { ArtifactRarityData } from "#src/models/artifact/ArtifactRarityData";
import type { ItemDefinition } from "#src/models/inventory/ItemDefinition";

import { Attribute } from "#src/models/character/Attribute";
import { ItemCategory } from "genshin-interface";
import { describe } from "vitest";

// The minor affix groups of the five-star rarity the artifact suites roll and enhance at, shared by their rarity data
export const RARITY_MINOR_AFFIX_GROUPS: ArtifactRarityData["minorAffixGroups"] = [
  { attribute: Attribute.Attack, values: [1, 2] },
  { attribute: Attribute.Health, values: [10, 20] },
  { attribute: Attribute.CriticalRate, values: [3, 4] },
];

// The bag's definition of the five-star flower piece the artifact suites hold
export const FLOWER_ITEM_DEFINITION: ItemDefinition = {
  category: ItemCategory.Artifact,
  id: 101,
  name: "Flower Piece",
  rank: 1,
  rarity: 5,
  stackLimit: 1,
};

describe.todo("constants");
