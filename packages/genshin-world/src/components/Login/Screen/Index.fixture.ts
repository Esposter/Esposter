import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { LoginStage } from "#src/models/login/LoginStage";
import { LoginTimeOfDay } from "#src/models/login/LoginTimeOfDay";
import { LoginPartFamilyMeshRegexMap } from "#src/services/login/LoginPartFamilyMeshRegexMap";
import { readLoginData } from "#src/services/login/readLoginData";
import { computeLoginGlideTitleScrolled } from "#src/services/login/scene/computeLoginGlideTitleScrolled";
import { QualityTier } from "genshin-engine";
import { ENGLISH_GAME_TEXT, GameLanguage } from "genshin-text";

// The night sky at the title's pose, the English recording's, which the scene is first matched under, judged by
// `compare`'s shape and tone against its references
const loginData = await readLoginData(GAME_DATA_LOCAL_BASE_URL);
export const props = {
  gameDataBaseUrl: GAME_DATA_LOCAL_BASE_URL,
  gameText: ENGLISH_GAME_TEXT,
  // The walkway held at the title's opening moment, where the glide starts. A moving glide puts the walkway wherever
  // The frames of the shot happened to leave it, so a still holds it there
  heldScrolled: computeLoginGlideTitleScrolled(loginData.scroll.LoginScene_Bridge01_Vo),
  isDownloadFailed: false,
  isDownloading: false,
  isInterfaceHidden: false,
  language: GameLanguage.English,
  loginData,
  playerName: "",
  progress: 0,
  sceneExportBaseUrl: "",
  stage: LoginStage.Title,
  timeOfDay: LoginTimeOfDay.Night,
};
export const readyEvent = "ready";
// The first mount compiles the scene's WebGPU pipelines: 9 s to ready on a cold visual run, against 2.4 s for each
// Variant once they are compiled, so the budget is the cold cost with headroom over the default test timeout
export const timeoutMs = Temporal.Duration.from({ seconds: 30 }).total("milliseconds");
// The visual suite holds the scene still for its image: its glide held at the loop's start, drawn at the middle
// Tier, whose anti-aliasing does not jitter as the highest tier's does, with no interface over it, so a light or
// A part that changes how the scene looks shows as an image that moved, which a frame's mean score can hide
export const stillProps = { heldScrolled: 0, isInterfaceHidden: true, qualityTier: QualityTier.Medium };
// Every hour, night being the fixture's own
export const variants = {
  dawn: { timeOfDay: LoginTimeOfDay.Dawn },
  day: { timeOfDay: LoginTimeOfDay.Day },
  dusk: { timeOfDay: LoginTimeOfDay.Dusk },
};
// The login's own exports: the families of the scene's parts a witness render draws from them, the sky's dome, moon and
// Stars, which the scene's sky draws, and what the scene does not draw yet (Login/Scene/Inventory.reference.ts): the
// Door's auras, the cloud layer and the aurora on the one dome, and the galaxy
export const witnessComponents = {
  login: {
    witnessFamilies: LoginPartFamilyMeshRegexMap,
    witnessStandIns: {
      sky: /^(?:Sky_LOD\d Enviro_Atmosphere_Layer_Mat|Moon_LOD\d moon_layer_mat|Enviro_Stars_LOD\d stars_layer_mat)$/u,
    },
    witnessUndrawn: {
      auras: /^Eff_Model_Cone_\d+ Eff_Aura_/u,
      aurora: /^Cloud_LOD\d aurora_layer_mat$/u,
      cloudLayer: /^Cloud_LOD\d Enviro_Cloud_Layer_Mat$/u,
      galaxy: /^MilkywayPlane Enviro_Galaxy_/u,
    },
  },
};
