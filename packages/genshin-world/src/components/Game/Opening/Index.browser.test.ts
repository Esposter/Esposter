import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import GameOpening from "#src/components/Game/Opening/Index.vue";
import { GameDataKeys } from "#src/generated/gameDataKeys";
import { getGameDataRecord } from "#src/services/data/getGameDataRecord";
import { MARKS_FADE_MS, WHITE_HOLD_MS } from "#src/services/loading/constants";
import {
  LOGIN_DOOR_AFTER_LOAD_MS,
  LOGIN_PROGRESS_FILL_MS,
  LOGIN_STATUS_STEPS,
  LOGIN_TITLE_START_MS,
} from "#src/services/login/constants";
import { computeLoginDoorLiftMs } from "#src/services/login/door/computeLoginDoorLiftMs";
import { readLoginData } from "#src/services/login/readLoginData";
import { LOGIN_GLIDE_TITLE_SPEED } from "#src/services/login/scene/constants";
import { webGpuAdapter } from "#src/services/scene/webGpuAdapter.fixture";
import { GameLanguageTitleLogoMap } from "#src/services/splash/GameLanguageTitleLogoMap";
import { readTitleLogoPath } from "#src/services/splash/readTitleLogoPath";
import { ENGLISH_GAME_TEXT, GameLanguage } from "genshin-text";
import { getHostedAssetUrl, HOSTED_ASSETS_CACHE_NAME } from "hosted-assets";
import { afterEach, describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-vue";
import { nextTick } from "vue";

// The opening's own reads made first, so each of its reads is answered by the page's one fetch of it within a frame of
// Its mount rather than whenever the mirror answers
const [, { door, scroll }] = await Promise.all([
  readTitleLogoPath(GAME_DATA_LOCAL_BASE_URL, GameLanguageTitleLogoMap[GameLanguage.English]),
  readLoginData(GAME_DATA_LOCAL_BASE_URL),
]);

// Waits on the browser's own frame, kept before the clock is faked: a CSS animation's or transition's end is sent on a
// Rendering frame, which the faked frame clock never reaches
const waitForRealFrame = (requestRealFrame: typeof window.requestAnimationFrame): Promise<void> =>
  new Promise((resolve) => {
    requestRealFrame(() => {
      resolve();
    });
  });
// Every running animation played to its end, and the handoffs its end starts let run: a splash's animation settling
// Mounts the next screen, and a CSS animation's or transition's end fires its event on the next frame
const playAnimations = async (requestRealFrame: typeof window.requestAnimationFrame): Promise<void> => {
  const animations = window.document.getAnimations();
  for (const animation of animations) animation.finish();
  await Promise.all(animations.map(({ finished }) => finished));
  await waitForRealFrame(requestRealFrame);
  await waitForRealFrame(requestRealFrame);
  await nextTick();
};

describe("gameOpening", () => {
  const splashCount = 3;
  // The frames the flight's loop needs past its length to see it has arrived, at the fake clock's 16 ms a frame
  const flightFrameMs = 100;
  // The budget is the frames this case drives times what one of them costs, not a figure set from a run's load. Alone
  // On the desktop it requests 627 frames and takes 12,035 ms, so a frame costs 19.2 ms here (the login scene's own
  // Draw is 4.40 ms of that). The budget is twice the product, so a machine that takes half again as long a frame still
  // Passes
  const openingFrameCount = 627;
  const openingFrameCostMs = 19.2;
  const timeoutMs = openingFrameCount * openingFrameCostMs * 2;
  // The longest from the door being due to the door standing formed, which its click waits on: a copy of the walkway
  // At the glide's slowest pace before the door's copy reaches the walkway's far end, then the door's rise
  const doorArrivalMs =
    (scroll.LoginScene_Bridge01_Vo.length / LOGIN_GLIDE_TITLE_SPEED) * 1000 + computeLoginDoorLiftMs(door);

  // The fetch every case stubs in, captured before any stub: a read of the held base stays pending for good, and every
  // Other read goes to the browser's own fetch. The stub is never removed. A read a case starts can outlive the case,
  // Queued behind the cache's lookup, and one that reaches the network after its case answers with a 404 that a later
  // Case then reads
  const HELD_GAME_DATA_BASE_URL = "/held";
  const browserFetch = window.fetch.bind(window);
  const holdFetch = vi.fn<typeof fetch>((input, init) =>
    (input instanceof Request ? input.url : String(input)).startsWith(HELD_GAME_DATA_BASE_URL)
      ? new Promise<Response>(() => {})
      : browserFetch(input, init),
  );

  // The character pack index, whose request the click's download makes only while the hosted cache does not hold it
  const packIndexUrl = getHostedAssetUrl(
    GAME_DATA_LOCAL_BASE_URL,
    getGameDataRecord(GameDataKeys.characterPackIndex.index),
  );

  afterEach(() => {
    vi.useRealTimers();
  });

  // The title logo and the login's records are read from the hosted game data, so until they arrive the opening holds
  // The white its splashes play on rather than a title splash with no logo
  test("holds the splashes' white while its reads are in flight", async () => {
    expect.hasAssertions();

    // Every read of the held base held, under a base the page has read nothing from, so no read is answered by one made
    // Before
    vi.stubGlobal("fetch", holdFetch);
    const { container } = await render(GameOpening, {
      props: {
        gameDataBaseUrl: HELD_GAME_DATA_BASE_URL,
        gameText: ENGLISH_GAME_TEXT,
        language: GameLanguage.English,
        playerName: "",
        progress: 1,
        sceneExportBaseUrl: "",
      },
    });

    expect(container.querySelector(".splash-sequence")).toBeNull();
    expect(container.querySelector(".game-screen")).not.toBeNull();
  });

  // Each file starts with the origin's hosted cache holding no pack index, as a file run alone does: a read of it that
  // An earlier file stored is answered from the cache with no request, so the click's download never asks for the index
  test("starts with the character pack index unheld, so the click's download fetches it", async () => {
    expect.hasAssertions();

    const cache = await caches.open(HOSTED_ASSETS_CACHE_NAME);
    const held = await cache.match(packIndexUrl);

    expect(held).toBeUndefined();
  });

  // The game's opening end to end with the page already loaded, the order a console that loads quickly sees it in:
  // Each splash hands on to the next, the login screen's title waits for a click, the camera flies to the door, which
  // Waits for another and fades into white, the startup screen's marks are shown rather than skipped, and the
  // Opening finishes once they have faded and the white has held. The published packs are not requested until the
  // Title's click begins the login, and that click's download is held before the flight runs on its share
  test.skipIf(!webGpuAdapter)(
    "plays the splashes, the login's title, flight and door, the startup marks, then finishes",
    async () => {
      expect.hasAssertions();

      const requestRealFrame = window.requestAnimationFrame.bind(window);
      const realFetch = window.fetch.bind(window);
      const { promise: packIndexRequested, resolve: resolvePackIndexRequested } = Promise.withResolvers<void>();
      const fetchSpy = vi.fn<typeof fetch>((input, init) => {
        if (input === packIndexUrl) resolvePackIndexRequested();
        return realFetch(input, init);
      });
      vi.stubGlobal("fetch", fetchSpy);
      const { promise: held, resolve: resolveHeld } = Promise.withResolvers<void>();
      // The scene steps its frames by the time performance.now reads, so that clock is faked with the frame clock: left
      // Real, a machine that draws its frames faster covers less of the faked advance and the door never forms in it
      vi.useFakeTimers({ toFake: ["setTimeout", "requestAnimationFrame", "cancelAnimationFrame", "performance"] });
      const onFinish = vi.fn<() => void>();
      const { container } = await render(GameOpening, {
        props: {
          gameDataBaseUrl: GAME_DATA_LOCAL_BASE_URL,
          gameText: ENGLISH_GAME_TEXT,
          language: GameLanguage.English,
          onFinish,
          onHeld: () => {
            resolveHeld();
          },
          playerName: "",
          progress: 1,
          sceneExportBaseUrl: "",
        },
      });
      // The title logo's read resolves on the page's own fetch of it before the next frame, and the first splash mounts
      await waitForRealFrame(requestRealFrame);
      await nextTick();
      for (let splash = 0; splash < splashCount; splash++) {
        expect(container.querySelector(".splash-sequence")).not.toBeNull();

        /* oxlint-disable-next-line sequential-loops/no-await-in-loop -- Each step reads the last: each splash mounts
           only once the one before it has played, and the check reads the splash that play mounted */
        await playAnimations(requestRealFrame);
      }
      const loginScreen = container.querySelector<HTMLElement>(".login-screen");

      expect(loginScreen).not.toBeNull();

      await vi.advanceTimersByTimeAsync(LOGIN_TITLE_START_MS);

      expect(container.querySelector(".login-interface .title")).not.toBeNull();
      expect(fetchSpy.mock.calls.map(([url]) => url)).not.toContain(packIndexUrl);

      loginScreen?.click();
      // The click's download requests the pack index once the hosted cache's open and lookup settle; a click that
      // Started no download leaves this unresolved and the test fails on its timeout
      await packIndexRequested;
      await held;

      const lastStep = LOGIN_STATUS_STEPS.at(-1);
      await vi.advanceTimersByTimeAsync(
        (lastStep?.ms ?? 0) + LOGIN_PROGRESS_FILL_MS + LOGIN_DOOR_AFTER_LOAD_MS + doorArrivalMs + flightFrameMs,
      );

      expect(container.querySelector(".login-interface .prompt")).not.toBeNull();

      loginScreen?.click();
      await nextTick();
      // The entering stage reaches the interface through the screen's render and its own, and its fade starts once that
      // Render is drawn, a frame after the click
      await waitForRealFrame(requestRealFrame);
      await playAnimations(requestRealFrame);
      const marks = container.querySelector(".startup-loading .marks");

      expect(marks?.classList.contains("complete")).toBe(false);

      await playAnimations(requestRealFrame);

      expect(marks?.classList.contains("complete")).toBe(true);
      expect(onFinish).not.toHaveBeenCalled();

      await vi.advanceTimersByTimeAsync(MARKS_FADE_MS + WHITE_HOLD_MS + flightFrameMs);

      expect(onFinish).toHaveBeenCalledExactlyOnceWith();
    },
    timeoutMs,
  );
});
