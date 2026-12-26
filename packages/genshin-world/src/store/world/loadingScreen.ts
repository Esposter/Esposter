import type { LoadingScreen } from "#src/models/loading/LoadingScreen";
import type { LoadingScreens } from "#src/models/loading/LoadingScreens";
import type { GroundPoint } from "genshin-engine";

import { drawLoadingScreen } from "#src/services/loading/drawLoadingScreen";
import { LoadingTipTextLoaderMap } from "#src/services/loading/LoadingTipTextLoaderMap";
import { readLoadingScreens } from "#src/services/loading/readLoadingScreens";
import { findAreaAt } from "#src/services/map/findAreaAt";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { getSynchronizedFunction } from "@esposter/shared";
import { defineStore } from "pinia";
import { shallowRef } from "vue";

// What the loading screen of the jump under way draws, and the tables it is drawn from, read once the world is ready
// So that the first jump has them. A jump made before they arrive, or to land the game gives no screen, shows its marks
// Alone
export const useWorldLoadingScreenStore = defineStore("world/loadingScreen", () => {
  const worldSessionStore = useWorldSessionStore();
  const { onWorldReady, runInSession } = worldSessionStore;
  const worldTablesStore = useWorldTablesStore();
  const loadingScreen = shallowRef<LoadingScreen>();
  let loadingScreens: LoadingScreens | undefined;
  let tipText: Readonly<Record<string, string>> = {};
  const start = () => {
    onWorldReady(() => {
      getSynchronizedFunction(() =>
        runInSession(
          () =>
            Promise.all([
              readLoadingScreens(worldTablesStore.gameDataBaseUrl),
              LoadingTipTextLoaderMap[worldTablesStore.language](worldTablesStore.gameDataBaseUrl),
            ]),
          ([nextLoadingScreens, nextTipText]) => {
            loadingScreens = nextLoadingScreens;
            tipText = nextTipText;
          },
        ),
      )();
    });
  };
  const stop = () => {
    loadingScreen.value = undefined;
    loadingScreens = undefined;
    tipText = {};
  };
  // Draws the screen of a jump that lands at a point, its tip anew for each jump
  const drawScreen = ({ x, z }: GroundPoint) => {
    const area = findAreaAt(worldTablesStore.catalogue, x, z);
    loadingScreen.value =
      area && loadingScreens ? drawLoadingScreen(loadingScreens, tipText, area.id, Math.random) : undefined;
  };

  return { drawScreen, loadingScreen, start, stop };
});
