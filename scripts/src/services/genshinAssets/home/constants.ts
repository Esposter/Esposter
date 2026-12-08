// The game's furnishing-making and Trust tables in the dump, read by their names. The material table is the crafting's,
// Read by the same name, and the realm's tables are fetched into the dump from the AnimeGameData repository, never
// Committed
export const FURNITURE_MAKE_TABLE_NAME = "FurnitureMakeExcelConfigData";
export const HOMEWORLD_LEVEL_TABLE_NAME = "HomeworldLevelExcelConfigData";
export const COMFORT_LEVEL_TABLE_NAME = "HomeWorldComfortLevelExcelConfigData";
// The use an item carries to learn the furnishing it names as its first parameter: a diagram, one item for each
// Blueprint
export const UNLOCK_FURNITURE_USE_OP = "ITEM_USE_UNLOCK_FURNITURE_FORMULA";
// The garden's field and plant tables: the fields a garden lays out, and the seeds each field's plant grows
export const FARM_FIELD_TABLE_NAME = "HomeWorldFarmFieldExcelConfigData";
export const PLANT_TABLE_NAME = "HomeWorldPlantExcelConfigData";
// The home event table: a reward event gives a companion a furnishing suite it favours, its one-time reward and the
// Talk it speaks, and a summon event the same talk as the companion's invitation. Only the reward events are published
export const HOME_EVENT_TABLE_NAME = "HomeWorldEventExcelConfigData";
// The home NPC table: each companion's row, with the three talks it speaks in the realm, the second and third each
// Gated by a Friendship Level and the first by none
export const HOME_NPC_TABLE_NAME = "HomeWorldNPCExcelConfigData";
export const HOME_AVATAR_REWARD_EVENT_TYPE = "HOME_AVATAR_REWARD_EVENT";
export const HOME_AVATAR_SUMMON_EVENT_TYPE = "HOME_AVATAR_SUMMON_EVENT";
// The realm's area table, which holds the load each area holds at most, and the furnishing table, which holds the load
// Each furnishing takes up in its area
export const AREA_COMFORT_TABLE_NAME = "HomeWorldAreaComfortExcelConfigData";
export const FURNITURE_TABLE_NAME = "HomeWorldFurnitureExcelConfigData";
// The special types a fish and a lava fish carry in the furnishing table, whose components take no load of their own
export const FISH_FURNITURE_TYPES: readonly string[] = ["Fish", "LavaFish"];
// The fish each pond holds at most, by the special type the furnishing table gives it: up to five Ornamental Fish in
// The Pool of Sapphire Grace and three in the Shaded Clarity fish tank, as the wiki's pages give them. The Molten Lava
// Pool names no count there, so it is left out until a source gives one
export const POND_FISH_LIMIT_MAP: Readonly<Record<string, number>> = { Fishpond: 5, Fishtank: 3 };
