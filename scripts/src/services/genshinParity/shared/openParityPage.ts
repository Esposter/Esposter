import type { ParityPageOptions } from "#src/models/genshinParity/shared/ParityPageOptions";
import type { Page } from "playwright";

import { getComponentDirectory } from "#src/services/genshinAssets/shared/getComponentDirectory";
import {
  DEVICE_SCALE_MARGIN,
  INTERFACE_HEIGHT,
  PARITY_BACKDROP_FILE,
  PARITY_FRAME_MS,
  PARITY_MOUNT_SETTLE_MS,
  PARITY_RANDOM_SEED,
  PARITY_READY_TIMEOUT_MS,
  PARITY_WORLD_START_MS,
  RESOURCE_TIMING_BUFFER_SIZE,
  WITNESS_LAYOUT_PATH,
  WITNESS_PATH_PREFIX,
} from "#src/services/genshinParity/shared/constants";
import { countDrawnFrames } from "#src/services/genshinParity/shared/countDrawnFrames";
import { holdFrameClock } from "#src/services/genshinParity/shared/holdFrameClock";
import { reportConsoleError } from "#src/services/genshinParity/shared/reportConsoleError";
import { resolveParityPageRoot } from "#src/services/genshinParity/shared/resolveParityPageRoot";
import { waitForRequestedFrame } from "#src/services/genshinParity/shared/waitForRequestedFrame";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { getResultAsync, InvalidOperationError, noop, Operation } from "@esposter/shared";
import { WITNESS_LAYOUT_FILE_NAME } from "genshin-world/sceneExport";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";
import sharp from "sharp";

declare global {
  interface Window {
    // Set by a scene's page once the scene has mounted, which `openParityPage` waits for before the first held step
    checkSceneRendered?: () => boolean;
    // Set by the page each time it asks the browser for a frame, and taken by the step that fires it
    parityFrameRequested?: boolean;
    // The frames a held-clock page has drawn, counted from the GPU submissions each requested frame makes
    // (`countDrawnFrames`)
    parityFramesDrawn?: number;
    // Moves a held frame clock on by the milliseconds given, where `isFrameClockHeld` holds it
    parityStepFrameClock: (ms: number) => void;
  }
}
// The parity page on one screen, at the game's interface height and the reference's aspect, drawn at the reference's
// Pixel Size, once it has drawn. It launches its own Edge, with the flags an unlimited frame rate needs, and closes it
// With the page. A backdrop is served to the page under the name its query gives, which it draws behind the screen, and
// A witness's exports Under `WITNESS_PATH_PREFIX`: its layout, which the query names with the component whose claims
// The page reads, and its Meshes and textures by their export folders. The caller closes the page with `close`, which
// Closes its context and the Browser
export const openParityPage = async ({
  backdropPath,
  height,
  isBackdropBlurred,
  isClockFaked,
  isFrameClockHeld,
  isFrameRateUnlimited,
  motion,
  pageRoot,
  props,
  screen,
  variant,
  width,
  windowLeft,
  witness,
  witnessMeshes,
}: ParityPageOptions): Promise<{ close: () => Promise<void>; page: Page }> => {
  // Unlimited, a frame is drawn as soon as the last is, so a frame's time is what drawing it costs rather than the
  // Display's refresh
  const browser = await chromium.launch({
    args: isFrameRateUnlimited ? ["--disable-gpu-vsync", "--disable-frame-rate-limit"] : [],
    channel: "msedge",
  });
  // A canvas is drawn at its CSS size times the device's ratio, floored, and the browser holds that ratio in single
  // Precision, so the height over the interface's exactly can floor a row short: the ratio is lifted by a margin,
  // And the width is the least in CSS pixels whose drawn width is the one asked for, so a scene draws exactly the
  // Pixels a reference is resized to at any aspect
  const deviceScaleFactor = (height / INTERFACE_HEIGHT) * (1 + DEVICE_SCALE_MARGIN);
  // A context that fails to open closes the browser, since no caller receives it to close
  const context = await getResultAsync(() =>
    browser.newContext({
      deviceScaleFactor,
      viewport: { height: INTERFACE_HEIGHT, width: Math.ceil(width / deviceScaleFactor) },
    }),
  ).match(
    (value) => value,
    async (error) => {
      await browser.close();
      throw error;
    },
  );
  const close = async (): Promise<void> => {
    await context.close();
    await browser.close();
  };
  // A failure once the page is open closes it, since no caller receives it to close
  const missingFiles: string[] = [];
  return getResultAsync(async () => {
    const page = await context.newPage();
    // A page error is printed as it happens, so a failure the screen logs and carries on past reaches the terminal too
    page.on("pageerror", (error) => {
      console.error(`parity page: ${String(error)}`);
    });
    page.on("console", async (message) => {
      if (message.type() === "error") await reportConsoleError(message);
    });
    await page.addInitScript((size) => {
      performance.setResourceTimingBufferSize(size);
    }, RESOURCE_TIMING_BUFFER_SIZE);
    const motionQuery = motion ? `&motion=${motion}` : "";
    const propsQuery = props ? `&props=${encodeURIComponent(JSON.stringify(props))}` : "";
    const variantQuery = variant ? `&variant=${encodeURIComponent(variant)}` : "";
    const backdropQuery = backdropPath
      ? `&backdrop=${PARITY_BACKDROP_FILE}${isBackdropBlurred ? "&backdropBlurred" : ""}`
      : "";
    const windowLeftQuery = windowLeft === undefined ? "" : `&windowLeft=${windowLeft}`;
    // A backdrop is served as the image its bytes are, since a cached one has no extension to read its format from
    if (backdropPath) {
      const { format } = await sharp(backdropPath).metadata();
      await page.route(`**/${PARITY_BACKDROP_FILE}`, (route) =>
        route.fulfill({ contentType: `image/${format ?? "png"}`, path: backdropPath }),
      );
    }
    const witnessQuery = witness
      ? `&witness=${encodeURIComponent(`${WITNESS_PATH_PREFIX}${WITNESS_LAYOUT_PATH}`)}&witnessComponent=${witness}`
      : "";
    if (witness) {
      const { assets, root } = getComponentDirectory(witness);
      await page.route(`**${WITNESS_PATH_PREFIX}**`, (route) =>
        getResultAsync(async () => {
          const path = decodeURIComponent(new URL(route.request().url()).pathname.slice(WITNESS_PATH_PREFIX.length));
          const filePath = path === WITNESS_LAYOUT_PATH ? join(root, WITNESS_LAYOUT_FILE_NAME) : join(assets, path);
          // An export not on disk is answered as missing: the page fails loading it, and whatever failure follows is
          // Thrown With the path. Fulfilling from a file that is not there would reject inside this handler, where
          // Nothing awaits it
          if (!existsSync(filePath)) {
            missingFiles.push(filePath);
            return route.fulfill({ status: 404 });
          }
          // A page that draws only some meshes is served the placements of those alone: the city's others only slow it
          if (path === WITNESS_LAYOUT_PATH && witnessMeshes) {
            const meshes = new Set(witnessMeshes);
            const layout = parseMachineJson<{ placements: { mesh: string }[] }>(await readFile(filePath, "utf8"));
            layout.placements = layout.placements.filter(({ mesh }) => meshes.has(mesh));
            return route.fulfill({ body: JSON.stringify(layout), contentType: "application/json" });
          }
          return route.fulfill({ path: filePath });
        }).match(noop, (error) => {
          // Nothing awaits this handler, so its failure is named here, and the page is answered rather than left
          // Waiting on it
          console.error(`parity page: ${route.request().url()}: ${error.message}`);
          return route.fulfill({ status: 500 });
        }),
      );
    }
    // A faked clock runs only as far as the caller moves it, frame by frame, so a motion is shot at exact moments.
    // Installed Alone, it flows with real time, so the frames a page draws would depend on how fast the machine runs:
    // It is paused Where it starts, and the page's loading steps it with `runFor` as it does
    if (isClockFaked) {
      await page.clock.install({ time: 0 });
      await page.clock.pauseAt(0);
      // A scene's loop asks for its next frame only once the last has drawn, which takes real time. A step taken before
      // That request fires no frame, so the frame after it covers two steps and the scene's time differs by how the
      // Steps Fell, so each request is marked here and a step waits for the mark (`waitForRequestedFrame`) The page's
      // Random numbers are seeded with it, since a scene draws lightning and wildlife from them every frame, Which a
      // Run's frames would otherwise differ by
      await page.addInitScript((seed: number) => {
        const requestFrame = window.requestAnimationFrame;
        window.requestAnimationFrame = (callback: FrameRequestCallback) => {
          window.parityFrameRequested = true;
          return requestFrame(callback);
        };
        let state = seed;
        window.Math.random = () => {
          state = (state + 0x6d_2b_79_f5) >>> 0;
          let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
          mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed);
          return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
        };
      }, PARITY_RANDOM_SEED);
      // A held frame clock stands still through the load: the frames a page draws before it is ready move nothing their
      // Animations read, since the time each reads is `performance.now`, and the number of those frames depends on how
      // Long the page's workers take. The caller moves it on with each frame it steps (`parityStepFrameClock`), and the
      // World's clock moves with it (`holdFrameClock`), since `Temporal.Now` is not faked by the clock's `Date`
      if (isFrameClockHeld) await page.addInitScript(holdFrameClock, PARITY_WORLD_START_MS);
      if (isFrameClockHeld) await page.addInitScript(countDrawnFrames);
    }
    const pageUrl = pageRoot ?? (await resolveParityPageRoot());
    // Opened at its load event rather than once idle, so a fetch the page issues after ready is not in the readings the
    // Page takes at the ready signal
    await page.goto(
      `${pageUrl}?screen=${screen}${motionQuery}${propsQuery}${variantQuery}${backdropQuery}${windowLeftQuery}${witnessQuery}`,
    );
    // The page is drawn once it is ready, or never once a failure nothing caught has stopped it
    const readPageState = () =>
      page.evaluate(() => {
        const { parityError, parityReady } = window.document.body.dataset;
        return { parityError, parityReady };
      });
    if (!isClockFaked)
      await page
        .locator("body[data-parity-ready], body[data-parity-error]")
        .waitFor({ timeout: PARITY_READY_TIMEOUT_MS });
    // A held-clock scene is given its mount, and the real time its canvas takes to settle, before its first step: the
    // Canvas's first resize notification redraws a frame outside the clock when it lands after the camera, which would
    // Draw one more frame than the pad counts, so the wait lets it land first (`PARITY_MOUNT_SETTLE_MS`)
    if (isFrameClockHeld) {
      await page.waitForFunction(
        () => window.checkSceneRendered?.() === true || window.document.body.dataset.parityError !== undefined,
        undefined,
        { timeout: PARITY_READY_TIMEOUT_MS },
      );
      await page.waitForTimeout(PARITY_MOUNT_SETTLE_MS);
    }
    let { parityError, parityReady: readyScreen } = await readPageState();
    // A faked clock's steps wait for the page's frame requests. The wait is the ready timeout, not a frame's: a first
    // Frame that comes late (a renderer still initialising, its first pipelines compiling) would otherwise expire the
    // Wait and switch it off for the rest of the load, so the frames drawn before ready, and so the still, would depend
    // On the machine's speed. A page with no frames pays that timeout once, and is stepped on without the wait after it
    let isFrameAwaited = isClockFaked;
    while (parityError === undefined && readyScreen === undefined) {
      /* oxlint-disable sequential-loops/no-await-in-loop -- Each step reads the last: the page draws one frame after
         another until it is ready, and its readiness is read after the frame it drew */
      if (isFrameAwaited) isFrameAwaited = await waitForRequestedFrame(page, PARITY_READY_TIMEOUT_MS);
      await page.clock.runFor(PARITY_FRAME_MS);
      ({ parityError, parityReady: readyScreen } = await readPageState());
      // oxlint-enable sequential-loops/no-await-in-loop
    }
    if (parityError !== undefined) throw new InvalidOperationError(Operation.Read, screen, parityError);
    // An unknown name draws the list of screens, which would otherwise be shot and scored as the screen
    if (readyScreen !== screen)
      throw new InvalidOperationError(Operation.Read, screen, "not a screen with a fixture on the parity page");
    return { close, page };
  }).match(
    (value) => value,
    async (error) => {
      // The browser alone, which closes its context: a browser that has died with the page (its connection dropped
      // Under a load) has no context left to close, and closing one would throw over the failure that killed it
      await browser.close();
      // A missing export can fail the page in any way, an error the page reports or a readiness that never comes, so
      // Whatever failed it names the first export that was not on disk
      const [missingFile] = missingFiles;
      if (missingFile !== undefined) error.message = `${error.message}, its export ${missingFile} is not on disk`;
      throw error;
    },
  );
};
