import { DEV_CATALOGUE } from "#src/services/dev/constants.test";
import { LoadingTipTextLoaderMap } from "#src/services/loading/LoadingTipTextLoaderMap";
import { readLoadingScreens } from "#src/services/loading/readLoadingScreens";
import { flushReads } from "#src/services/shared/flushReads.test";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { useWorldLoadingScreenStore } from "#src/store/world/loadingScreen";
import { GameLanguage } from "genshin-text";
import { describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/loading/LoadingTipTextLoaderMap"));
vi.mock(import("#src/services/loading/readLoadingScreens"));

describe(useWorldLoadingScreenStore, () => {
  const emblemLayers = [{ opacity: 1, path: "M0 0" }];

  test("a jump draws the screen of the land it lands in, once the tables have arrived, and none outside every area", async () => {
    expect.hasAssertions();

    vi.mocked(readLoadingScreens).mockResolvedValue({
      areaIdScreenMap: { windrise: { emblem: "emblem", tipIds: [1] } },
      emblemLayersMap: { emblem: emblemLayers },
      tipIdTipMap: { 1: { descriptionTextId: "11", titleTextId: "10", weight: 1 } },
    });
    vi.mocked(LoadingTipTextLoaderMap[GameLanguage.English]).mockResolvedValue({ 10: "title", 11: "description" });
    const worldSessionStore = startTestWorldSession({ catalogue: DEV_CATALOGUE });
    const worldLoadingScreenStore = useWorldLoadingScreenStore();
    worldLoadingScreenStore.start();
    worldLoadingScreenStore.drawScreen({ x: 0, z: 0 });
    const unreadScreen = worldLoadingScreenStore.loadingScreen;
    worldSessionStore.markWorldReady();
    await flushReads();
    worldLoadingScreenStore.drawScreen({ x: 0, z: 0 });
    const drawnScreen = worldLoadingScreenStore.loadingScreen;
    worldLoadingScreenStore.drawScreen({ x: 101, z: 0 });

    expect(unreadScreen).toBeUndefined();
    expect(drawnScreen).toStrictEqual({ description: "description", emblemLayers, title: "title" });
    expect(worldLoadingScreenStore.loadingScreen).toBeUndefined();
  });
});
