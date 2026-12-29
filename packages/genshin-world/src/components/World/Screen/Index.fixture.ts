import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { FontainePartFamilyMeshRegexMap } from "#src/services/fontaine/FontainePartFamilyMeshRegexMap";
import { FontaineUndrawnMeshRegexMap } from "#src/services/fontaine/FontaineUndrawnMeshRegexMap";
import { InazumaPartFamilyMeshRegexMap } from "#src/services/inazuma/InazumaPartFamilyMeshRegexMap";
import { InazumaUndrawnMeshRegexMap } from "#src/services/inazuma/InazumaUndrawnMeshRegexMap";
import { LiyuePartFamilyMeshRegexMap } from "#src/services/liyue/LiyuePartFamilyMeshRegexMap";
import { LiyueUndrawnMeshRegexMap } from "#src/services/liyue/LiyueUndrawnMeshRegexMap";
import { MondstadtPartFamilyMeshRegexMap } from "#src/services/mondstadt/MondstadtPartFamilyMeshRegexMap";
import { MondstadtUndrawnMeshRegexMap } from "#src/services/mondstadt/MondstadtUndrawnMeshRegexMap";
import { NatlanPartFamilyMeshRegexMap } from "#src/services/natlan/NatlanPartFamilyMeshRegexMap";
import { NatlanUndrawnMeshRegexMap } from "#src/services/natlan/NatlanUndrawnMeshRegexMap";
import { NodKraiPartFamilyMeshRegexMap } from "#src/services/nod-krai/NodKraiPartFamilyMeshRegexMap";
import { NodKraiUndrawnMeshRegexMap } from "#src/services/nod-krai/NodKraiUndrawnMeshRegexMap";
import { SnezhnayaPartFamilyMeshRegexMap } from "#src/services/snezhnaya/SnezhnayaPartFamilyMeshRegexMap";
import { SnezhnayaUndrawnMeshRegexMap } from "#src/services/snezhnaya/SnezhnayaUndrawnMeshRegexMap";
import { SumeruPartFamilyMeshRegexMap } from "#src/services/sumeru/SumeruPartFamilyMeshRegexMap";
import { SumeruUndrawnMeshRegexMap } from "#src/services/sumeru/SumeruUndrawnMeshRegexMap";
import { WindrisePartFamilyMeshRegexMap } from "#src/services/windrise/WindrisePartFamilyMeshRegexMap";
import { WindriseUndrawnMeshRegexMap } from "#src/services/windrise/WindriseUndrawnMeshRegexMap";
import { takeOne } from "@esposter/shared";
import { QualityTier } from "genshin-engine";
import { ENGLISH_GAME_TEXT, GameLanguage } from "genshin-text";

const RegionRecordWorker = takeOne(
  Object.values(
    import.meta.glob<new () => Worker>("#src/workers/regionRecord.worker", {
      eager: true,
      import: "default",
      query: "?worker",
    }),
  ),
);
const TerrainTileWorker = takeOne(
  Object.values(
    import.meta.glob<new () => Worker>("#src/workers/terrainTile.worker", {
      eager: true,
      import: "default",
      query: "?worker",
    }),
  ),
);
// Windrise at its first hour, drawn every frame, so the visual suite's screenshot never settles on it. No reference of
// The game's compares clean on it yet, so it is on the page to be looked at and shot, its score a report only. The
// Region data is served at `/regions` by the parity page's Vite middleware, from the world's `src/data/regions`
export const isMotionOnly = true;
export const props = {
  accountAvatarUrl: "",
  accountName: "",
  createRegionRecordWorker: () => new RegionRecordWorker(),
  createTerrainWorker: () => new TerrainTileWorker(),
  gameDataBaseUrl: GAME_DATA_LOCAL_BASE_URL,
  gameText: ENGLISH_GAME_TEXT,
  isPaused: false,
  language: GameLanguage.English,
  qualityTier: QualityTier.High,
  regionDataBaseUrl: "regions",
  sceneExportBaseUrl: "",
  serverClockOffsetMs: 0,
};
export const readyEvent = "ready";
// Windrise's claims on its exports, and each capital's own on its region's, so no renderer of theirs falls to
// Windrise's families, whose terrain tiles and common ruins their exports hold too
export const witnessComponents = {
  fontaine: { witnessFamilies: FontainePartFamilyMeshRegexMap, witnessUndrawn: FontaineUndrawnMeshRegexMap },
  inazuma: { witnessFamilies: InazumaPartFamilyMeshRegexMap, witnessUndrawn: InazumaUndrawnMeshRegexMap },
  liyue: { witnessFamilies: LiyuePartFamilyMeshRegexMap, witnessUndrawn: LiyueUndrawnMeshRegexMap },
  mondstadt: { witnessFamilies: MondstadtPartFamilyMeshRegexMap, witnessUndrawn: MondstadtUndrawnMeshRegexMap },
  natlan: { witnessFamilies: NatlanPartFamilyMeshRegexMap, witnessUndrawn: NatlanUndrawnMeshRegexMap },
  "nod-krai": { witnessFamilies: NodKraiPartFamilyMeshRegexMap, witnessUndrawn: NodKraiUndrawnMeshRegexMap },
  snezhnaya: { witnessFamilies: SnezhnayaPartFamilyMeshRegexMap, witnessUndrawn: SnezhnayaUndrawnMeshRegexMap },
  sumeru: { witnessFamilies: SumeruPartFamilyMeshRegexMap, witnessUndrawn: SumeruUndrawnMeshRegexMap },
  windrise: { witnessFamilies: WindrisePartFamilyMeshRegexMap, witnessUndrawn: WindriseUndrawnMeshRegexMap },
};
