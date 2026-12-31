import type { InventoryItem } from "#src/models/inventory/InventoryItem";

import { englishNameText } from "#parity/englishNameText";
import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { readStatTables } from "#src/services/character/readStatTables";
import { createForgeProgress } from "#src/services/forging/createForgeProgress";
import { EMPTY_INVENTORY, EMPTY_WALLET } from "#src/services/inventory/constants";
import { getBagWeaponDetails } from "#src/services/inventory/getBagWeaponDetails";
import { readItemCategoryRoomMap } from "#src/services/inventory/readItemCategoryRoomMap";
import { readMaterialDataMap } from "#src/services/inventory/readMaterialDataMap";
import { createParty } from "#src/services/party/createParty";
import { EMPTY_GENSHIN_SAVE } from "#src/services/save/constants";
import { toHomeProgress } from "#src/services/save/toHomeProgress";
import { readWeaponIdArtMap } from "#src/services/weapon/readWeaponIdArtMap.fixture";
import { InventorySort, ItemCategory } from "genshin-interface";
import { ENGLISH_GAME_TEXT } from "genshin-text";

// The weapons' tab of the English client at 1080 high, holding 1,347 weapons, is sorted by quality.
// Its room is counted beside its name, as in `Weapons 1347/2000`, and the account tour's recording shows that order.
// Eleven five-star weapons at level 20 come first, then one at level 1.
// The four-star ones follow: two at level 50, the first of which is The Eye of Perception the detail panel opens on.
// Five more follow at level 40.
const WEAPON_COUNT = 1347;
const WEAPON_LEVEL = 20;
const WEAPON_RARITY = 4;
const EYE_OF_PERCEPTION_INDEX = 12;
export const EYE_OF_PERCEPTION_ID = 14409;
const SHOWN_WEAPONS: { level: number; rarity: number }[] = [
  ...Array.from({ length: 11 }, () => ({ level: 20, rarity: 5 })),
  { level: 1, rarity: 5 },
  { level: 50, rarity: 4 },
  { level: 50, rarity: 4 },
  ...Array.from({ length: 5 }, () => ({ level: 40, rarity: 4 })),
];
// The weapon on each tile the still shows, by its place in the tab, matched to the game's icons. The recording's webcam
// Covers the places left out
const PLACE_WEAPON_ID_MAP = new Map([
  [3, 15502],
  [4, 14501],
  [5, 13505],
  [6, 13505],
  [10, 11502],
  [11, 12501],
  [13, 11405],
  [14, 11401],
  [15, 15403],
  [16, 15401],
  [17, 15401],
  [18, 11403],
  [19, 15410],
  [20, 15405],
  [21, 15402],
  [22, 14410],
  [23, EYE_OF_PERCEPTION_ID],
  [24, 14408],
  [25, 14403],
  [26, 14402],
  [27, 14401],
  [28, 13407],
  [29, 13401],
  [30, 12405],
  [31, 12403],
  [32, 12403],
  [33, 12402],
  [34, 12401],
  [EYE_OF_PERCEPTION_INDEX, EYE_OF_PERCEPTION_ID],
]);
const { artifactMainAffixCurves, weaponDataMap, weaponGrowCurveMap } = await readStatTables(GAME_DATA_LOCAL_BASE_URL);
// The Eye of Perception's refinement, which the panel's rank reads, and a new weapon's for every other, whose panel the
// Still does not show
const EYE_OF_PERCEPTION_REFINEMENT = 5;
const weapons: InventoryItem[] = Array.from({ length: WEAPON_COUNT }, (_value, index) => {
  const shown = SHOWN_WEAPONS.at(index);
  const weaponData = weaponDataMap.get(PLACE_WEAPON_ID_MAP.get(index) ?? 0);
  const level = shown?.level ?? WEAPON_LEVEL;
  return {
    // The first phase whose cap holds the level
    ascension: Math.max(0, weaponData?.ascensionPhases.findIndex(({ maxLevel }) => maxLevel >= level) ?? 0),
    definition: {
      category: ItemCategory.Weapon,
      id: weaponData?.id ?? index,
      name: englishNameText[weaponData?.nameTextId ?? ""] || `Weapon ${index + 1}`,
      rank: index,
      rarity: shown?.rarity ?? WEAPON_RARITY,
      stackLimit: 1,
    },
    experience: 0,
    id: index,
    level,
    quantity: 1,
    refinement: index === EYE_OF_PERCEPTION_INDEX ? EYE_OF_PERCEPTION_REFINEMENT : 1,
  };
});

export const props = {
  artifactMainAffixCurves,
  // The weapons hold no cooking instruction, diagram or blueprint, and nothing is learned, so the bag's Use check reads
  // None
  blueprintMap: new Map(),
  cookingProgress: { learnedRecipeIds: [], proficiencies: {} },
  craftingProgress: { learnedRecipeIds: [] },
  craftingRecipeMap: new Map(),
  itemIdDishUseMap: new Map(),
  forgeProgress: createForgeProgress(Temporal.Instant.fromEpochMilliseconds(0)),
  forgeRecipeMap: new Map(),
  gadgetRows: [],
  gameText: ENGLISH_GAME_TEXT,
  getCharacterName: () => "",
  homeProgress: toHomeProgress(EMPTY_GENSHIN_SAVE.homeProgress),
  initialCategory: ItemCategory.Weapon,
  initialSelectedId: String(EYE_OF_PERCEPTION_INDEX),
  initialSort: InventorySort.Quality,
  instructionRecipeMap: new Map(),
  inventory: { ...EMPTY_INVENTORY, items: weapons, nextId: WEAPON_COUNT },
  itemRooms: await readItemCategoryRoomMap(GAME_DATA_LOCAL_BASE_URL),
  materialDataMap: await readMaterialDataMap(GAME_DATA_LOCAL_BASE_URL),
  names: englishNameText,
  party: createParty([TRAVELER_CHARACTER_ID]),
  wallet: EMPTY_WALLET,
  weaponIdArtMap: await readWeaponIdArtMap([...PLACE_WEAPON_ID_MAP.values()], weaponDataMap),
  // The weapons whose game data the bag reads, the Eye of Perception's panel among them, drawn from the game's own
  // Tables and names rather than typed out
  weaponDetails: getBagWeaponDetails(weapons, weaponDataMap, weaponGrowCurveMap, ENGLISH_GAME_TEXT, englishNameText),
};
