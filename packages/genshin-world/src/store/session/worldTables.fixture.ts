import type { WindriseSurface } from "#src/models/windrise/WindriseSurface";
import type { WorldStaticTables } from "#src/models/world/WorldStaticTables";
import type { FittedInterfaceRect } from "genshin-interface";

import { HudInterfaceRectName } from "#src/models/hud/HudInterfaceRectName";
import { WindrisePartFamily } from "#src/models/windrise/WindrisePartFamily";
import { ENGLISH_GAME_TEXT, GameLanguage } from "genshin-text";

// A rect with no extent at the origin, the empty value of each piece of the HUD's interface
const emptyInterfaceRect: FittedInterfaceRect = {
  anchorMax: [0, 0],
  anchorMin: [0, 0],
  pivot: [0, 0],
  position: [0, 0],
  size: [0, 0],
};
// A surface with no colour, detail, tones or parts, the empty value of each family of the Windrise's surfaces
const emptyWindriseSurface: WindriseSurface = {
  color: "",
  detail: { bands: [], metresPerTexel: 0, variance: 0 },
  palette: [],
  parts: {},
};
// The world's tables with every table empty, which a suite that tests one store reads from. Every object type of the
// Tables has its empty value here, and a suite that needs a table's entries overrides that table alone
export const worldTables: WorldStaticTables = {
  adventureRankTables: { levels: [], locks: [], worldLevelRows: [] },
  artifactMainAffixPools: [],
  artifactRarityDataMap: new Map(),
  catalogue: { regions: [] },
  characterIdPackReaderMap: new Map(),
  characterTalentKits: [],
  craftingBenchPlace: { position: { x: 0, z: 0 }, rotation: 0 },
  enemyTables: {
    enemyDropTableMap: new Map(),
    enemyKindMap: new Map(),
    enemyLevelCurves: {},
    reactionPoiseMap: new Map(),
  },
  frostbearingTreeLevels: [],
  frostbearingTreePlaces: [],
  gameDataBaseUrl: "",
  gameText: ENGLISH_GAME_TEXT,
  hudInterfaceRects: {
    [HudInterfaceRectName.ActionButtons]: emptyInterfaceRect,
    [HudInterfaceRectName.BackMap]: emptyInterfaceRect,
    [HudInterfaceRectName.HealthBarContainer]: emptyInterfaceRect,
    [HudInterfaceRectName.LocalAvatarMark]: emptyInterfaceRect,
    [HudInterfaceRectName.MainPage]: emptyInterfaceRect,
    [HudInterfaceRectName.MapInfo]: emptyInterfaceRect,
    [HudInterfaceRectName.MapMarks]: emptyInterfaceRect,
    [HudInterfaceRectName.MiniMap]: emptyInterfaceRect,
    [HudInterfaceRectName.MoveJoystickGroup]: emptyInterfaceRect,
    [HudInterfaceRectName.MoveJoystickHead]: emptyInterfaceRect,
    [HudInterfaceRectName.PlayerProfileButton]: emptyInterfaceRect,
    [HudInterfaceRectName.SightFanMark]: emptyInterfaceRect,
    [HudInterfaceRectName.SouthImage]: emptyInterfaceRect,
    [HudInterfaceRectName.SouthMark]: emptyInterfaceRect,
    [HudInterfaceRectName.TeamButtonContainer]: emptyInterfaceRect,
    [HudInterfaceRectName.TopPanel]: emptyInterfaceRect,
  },
  itemRooms: {},
  language: GameLanguage.English,
  loadTipTables: () => Promise.resolve({ tips: [], tipText: {} }),
  materialDataMap: new Map(),
  monumentPlaces: [],
  nameText: {},
  regionCityIds: {},
  reliquaryPieceEntryMap: new Map(),
  reliquarySets: [],
  resinParam: {
    originalResinCap: 0,
    originalResinRefillCap: 0,
    originalResinRegenMinutes: 0,
    primogemResinRefillPrices: [],
    primogemResinRestore: 0,
  },
  seelies: [],
  shrineKeySources: [],
  shrinePlaces: [],
  startingCharacterIdKitMap: new Map(),
  statTables: {
    artifactExpMaterialMap: new Map(),
    artifactMainAffixCurves: [],
    artifactRarityDataMap: new Map(),
    artifactSetDataMap: new Map(),
    characterDataMap: new Map(),
    characterExpMaterials: [],
    characterExpToNext: [],
    characterGrowCurveMap: new Map(),
    forgeQueuePlayerLevels: [],
    levelCoefficientTables: {
      characterLevelMultiplierMap: {},
      crystallizeShieldHealthMap: {},
      enemyLevelMultiplierMap: {},
    },
    masterlessLevelLiftMap: new Map(),
    weaponDataMap: new Map(),
    weaponEnhancementOres: [],
    weaponGrowCurveMap: new Map(),
  },
  timeTrialPlaces: [],
  wildlifePlaces: [],
  windriseData: {
    baseGrounds: [{ base: 0, features: [], hills: [] }],
    groundLayers: { cellSize: 0, layers: {}, origin: [], size: [] },
    oak: { clusters: [], limbs: [], roots: [] },
    paving: { placements: [], shapes: {} },
    plants: [],
    statue: { parts: [] },
    surfaces: {
      [WindrisePartFamily.Ground]: { ...emptyWindriseSurface, layers: {} },
      [WindrisePartFamily.Oak]: emptyWindriseSurface,
      [WindrisePartFamily.Paving]: emptyWindriseSurface,
      [WindrisePartFamily.Statue]: emptyWindriseSurface,
    },
    water: { level: 0 },
  },
};
