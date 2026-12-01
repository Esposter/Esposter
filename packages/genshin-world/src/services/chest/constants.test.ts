import type { ArtifactDropTables } from "#src/models/chest/ArtifactDropTables";

import {
  CHARACTER_EXP_ONE_STAR_ITEM_ID,
  CHARACTER_EXP_TWO_STAR_ITEM_ID,
  CHEST_ONE_STAR_WEAPON_ITEM_IDS,
} from "#src/services/chest/constants";
import { takeOne } from "@esposter/shared";
import { describe } from "vitest";

// The drop tables of a chest that holds no artifact set, for the openings that drop none
export const NO_ARTIFACT_DROP_TABLES: ArtifactDropTables = {
  artifactMainAffixPools: [],
  artifactRarityDataMap: new Map(),
  reliquarySets: [],
};
// What a Common chest pours out with no artifact set to draw from, its pool's first weapon and the Character EXP
// Its pool names
export const COMMON_DROPS = [
  { count: 1, itemId: takeOne(CHEST_ONE_STAR_WEAPON_ITEM_IDS, 0) },
  { count: 4, itemId: CHARACTER_EXP_ONE_STAR_ITEM_ID },
  { count: 1, itemId: CHARACTER_EXP_TWO_STAR_ITEM_ID },
];

describe.todo("constants");
