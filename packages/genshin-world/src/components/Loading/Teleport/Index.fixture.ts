import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { drawLoadingScreen } from "#src/services/loading/drawLoadingScreen";
import { LoadingTipTextLoaderMap } from "#src/services/loading/LoadingTipTextLoaderMap";
import { readLoadingScreens } from "#src/services/loading/readLoadingScreens";
import { takeOne } from "@esposter/shared";
import { ENGLISH_GAME_TEXT, GameLanguage } from "genshin-text";

// The reference's jump: to Nod-Krai by night in the Indonesian client, its tip the one on Lunar-Charged, every mark lit
const AREA_ID = "paha-isle";
const TIP_ID = 1900;
const [loadingScreens, tipText] = await Promise.all([
  readLoadingScreens(GAME_DATA_LOCAL_BASE_URL),
  LoadingTipTextLoaderMap[GameLanguage.Indonesian](GAME_DATA_LOCAL_BASE_URL),
]);
const { emblem } = takeOne(loadingScreens.areaIdScreenMap, AREA_ID);

export const props = {
  gameText: ENGLISH_GAME_TEXT,
  isNight: true,
  loadingScreen: drawLoadingScreen(
    { ...loadingScreens, areaIdScreenMap: { [AREA_ID]: { emblem, tipIds: [TIP_ID] } } },
    tipText,
    AREA_ID,
    () => 0,
  ),
  progress: 1,
};
