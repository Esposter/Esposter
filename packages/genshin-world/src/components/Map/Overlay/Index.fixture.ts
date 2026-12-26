import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Currency } from "#src/models/inventory/Currency";
import { RegionId } from "#src/models/shared/RegionId";
import { NameTextLoaderMap } from "#src/services/character/NameTextLoaderMap";
import { EMPTY_WALLET } from "#src/services/inventory/constants";
import { computeUnlockedJumpLandmarks } from "#src/services/map/computeUnlockedJumpLandmarks";
import { MAP_REFERENCE_CENTRE, MAP_REFERENCE_ZOOM_METRES } from "#src/services/map/constants";
import { readMapSubareaLabels } from "#src/services/map/readMapSubareaLabels";
import { readResinParam } from "#src/services/originalResin/readResinParam";
import { readCatalogue } from "#src/services/world/readCatalogue";
import { readRegionLandmarks } from "#src/services/world/readRegionLandmarks";
import { ENGLISH_GAME_TEXT, GameLanguage } from "genshin-text";

// The map on M over the English PC client's Jueyun Karst, centred where the reference's marks put it, the player away
// In the Sea of Clouds as the reference's tag names, scored against the wiki's full-screen 1080p screenshot of it
const catalogue = await readCatalogue(GAME_DATA_LOCAL_BASE_URL);
// The landmarks the reference's map held, which predates both regions' subregions, so the land west of Minlin is empty
// Night in it. Each is unlocked here and no quest is done, which holds a weekly boss's entrance back as the world does
const REFERENCE_REGION_IDS: ReadonlySet<RegionId> = new Set([RegionId.Liyue, RegionId.Mondstadt]);
const referenceRegions = catalogue.regions.filter(({ id }) => REFERENCE_REGION_IDS.has(id));
const referenceAreaIds = new Set(
  referenceRegions.flatMap(({ areas }) => areas.filter(({ subregion }) => !subregion).map(({ id }) => id)),
);
const regionLandmarks = await Promise.all(referenceRegions.map(({ id }) => readRegionLandmarks("regions", id)));
const jumpLandmarks = regionLandmarks.flatMap(({ landmarks }) =>
  landmarks.filter(({ areaId }) => referenceAreaIds.has(areaId)),
);
const landmarks = computeUnlockedJumpLandmarks(jumpLandmarks, new Set(jumpLandmarks.map(({ id }) => id)), new Set());
const resinParam = await readResinParam(GAME_DATA_LOCAL_BASE_URL);

const now = Temporal.Now.instant();

export const props = {
  camera: { facing: 0, x: MAP_REFERENCE_CENTRE.x - 960, yaw: 0, z: MAP_REFERENCE_CENTRE.z + 1910 },
  catalogue,
  explorationAreas: [],
  gameDataBaseUrl: GAME_DATA_LOCAL_BASE_URL,
  gameText: ENGLISH_GAME_TEXT,
  landmarks,
  lockedLandmarks: [],
  mapPins: [],
  metres: MAP_REFERENCE_ZOOM_METRES,
  nameText: await NameTextLoaderMap[GameLanguage.English](GAME_DATA_LOCAL_BASE_URL),
  now,
  recordedDoingIds: new Set<string>(),
  resinParam,
  startCentre: MAP_REFERENCE_CENTRE,
  subareaLabels: await readMapSubareaLabels(GAME_DATA_LOCAL_BASE_URL),
  // The reference's top bar reads 12, held at the moment the map opens so none regenerates, with the Primogems for a
  // Refill, which lights the plus
  wallet: { ...EMPTY_WALLET, [Currency.OriginalResin]: 12, [Currency.Primogem]: 1600, originalResinChangedAt: now },
};
