import type { ArchiveProgress } from "#src/models/archive/ArchiveProgress";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { ArchiveSection } from "#src/models/archive/ArchiveSection";
import { ArchiveTextLoaderMap } from "#src/services/archive/ArchiveTextLoaderMap";
import { readArchiveEntries } from "#src/services/archive/readArchiveEntries";
import { readStatTables } from "#src/services/character/readStatTables";
import { readWeaponIdArtMap } from "#src/services/weapon/readWeaponIdArtMap.fixture";
import { ENGLISH_GAME_TEXT, GameLanguage } from "genshin-text";

const sectionEntriesMap = await readArchiveEntries(GAME_DATA_LOCAL_BASE_URL);
const textMap = await ArchiveTextLoaderMap[GameLanguage.English](GAME_DATA_LOCAL_BASE_URL);
const { weaponDataMap } = await readStatTables(GAME_DATA_LOCAL_BASE_URL);
// The first forty weapons of the Equipment section are open, so the grid's rows read by name and the count reads forty
const OPENED_ENTRY_COUNT = 40;
const equipmentEntryIds = sectionEntriesMap[ArchiveSection.Equipment].slice(0, OPENED_ENTRY_COUNT).map(({ id }) => id);
const progressMap: ArchiveProgress = new Map([[ArchiveSection.Equipment, new Set(equipmentEntryIds)]]);
// Fillet Blade and White Iron Greatsword read dimmed, and the first weapon, picked, wears no "New" badge, as the still
// Shows
const DIMMED_ENTRY_INDEXES = new Set([13, 17]);
const dimmedEntryIds = new Set(equipmentEntryIds.filter((_value, index) => DIMMED_ENTRY_INDEXES.has(index)));
const newEntryIds = new Set(equipmentEntryIds.filter((_value, index) => index > 0 && !DIMMED_ENTRY_INDEXES.has(index)));
// The screen is ready once the picked weapon has drawn
export const readyEvent = "ready";

export const props = {
  dimmedEntryIds,
  gameDataBaseUrl: GAME_DATA_LOCAL_BASE_URL,
  gameText: ENGLISH_GAME_TEXT,
  killsMap: new Map<number, number>(),
  newEntryIds,
  progressMap,
  sectionEntriesMap,
  textMap,
  weaponDataMap,
  weaponIdArtMap: await readWeaponIdArtMap(
    equipmentEntryIds.filter((id) => weaponDataMap.has(id)),
    weaponDataMap,
  ),
};
