// @vitest-environment nuxt
import type { WorldScreenProps } from "genshin-world";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import GenshinDev from "#src/components/Genshin/Dev/Index.vue";
import GenshinWorld from "#src/components/Genshin/World.vue";
import { useGenshinDevSaveCommands } from "#src/composables/genshin/useGenshinDevSaveCommands";
import { noop } from "@esposter/shared";
import { flushPromises } from "@vue/test-utils";
import { ENGLISH_GAME_TEXT, GameLanguage } from "genshin-text";
import { EMPTY_GENSHIN_SAVE } from "genshin-world/save";
import { afterEach, describe, expect, test, vi } from "vitest";

// The production wrapper passes the URL to the renderer. Observe that boundary without starting WebGPU.
const receiveSceneExport = vi.hoisted(() => vi.fn<(url: string) => void>());
vi.mock(import("genshin-world"), async (importOriginal) => {
  const actual = await importOriginal();

  return {
    ...actual,
    WorldScreen: {
      inheritAttrs: false,
      props: ["sceneExportBaseUrl"],
      setup: ({ sceneExportBaseUrl }: Pick<WorldScreenProps, "sceneExportBaseUrl">) => {
        receiveSceneExport(sceneExportBaseUrl);
        return () => null;
      },
    } as unknown as typeof actual.WorldScreen,
  };
});

vi.mock(import("#src/composables/genshin/useGenshinDevSaveCommands"), () => ({
  useGenshinDevSaveCommands: vi.fn<typeof useGenshinDevSaveCommands>(),
}));

// The developer commands on their own, since the world mounts none where the test environment strips its block
const mountDevSurface = () =>
  mountSuspendedInHost(GenshinDev, {
    props: {
      applySave: noop,
      gameDataBaseUrl: "",
      gameText: ENGLISH_GAME_TEXT,
      getSave: () => EMPTY_GENSHIN_SAVE,
      language: GameLanguage.English,
    },
  });

describe("genshinWorld", () => {
  const serverClockOffsetMs = 0;

  // Nuxt strips the `DevOnly` block that mounts the developer surface out of a template in a production build, and the
  // Unit environment compiles its templates the same way, so the world mounts no surface here. The development cases
  // Mount the surface on its own
  const mountWorld = () =>
    mountSuspendedInHost(GenshinWorld, {
      props: {
        gameText: ENGLISH_GAME_TEXT,
        isHeld: false,
        isPaused: false,
        language: GameLanguage.English,
        save: EMPTY_GENSHIN_SAVE,
        serverClockOffsetMs,
      },
    });

  afterEach(() => {
    Reflect.deleteProperty(window, "__dev");
    receiveSceneExport.mockClear();
    vi.restoreAllMocks();
  });

  test("a build outside Nuxt development mounts the world with no scene exports", async () => {
    expect.hasAssertions();

    await mountWorld();

    expect(receiveSceneExport).toHaveBeenCalledExactlyOnceWith("");
  });

  test("production build offers neither", async () => {
    expect.hasAssertions();

    const component = await mountWorld();
    await flushPromises();

    expect(component.findAll("h2")).toHaveLength(0);
    expect(useGenshinDevSaveCommands).not.toHaveBeenCalled();
    expect(window).not.toHaveProperty("__dev");
  });

  test("development build registers the commands on the window and draws nothing", async () => {
    expect.hasAssertions();

    const component = await mountDevSurface();
    await flushPromises();

    expect(window).toHaveProperty("__dev.run");
    expect(useGenshinDevSaveCommands).toHaveBeenCalledTimes(1);
    expect(vi.mocked(useGenshinDevSaveCommands).mock.lastCall?.[0].devRegistry).toBeDefined();
    expect(component.findAll("h2")).toHaveLength(0);
  });
});
