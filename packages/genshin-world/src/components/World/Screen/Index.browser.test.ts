import type { Pinia } from "pinia";

import { props } from "#src/components/World/Screen/Index.fixture";
import WorldScreen from "#src/components/World/Screen/Index.vue";
import liyueRegionJson from "#src/data/regions/liyue.json";
import { LOAD_STEP_MEASURE_PREFIX } from "#src/services/loading/constants";
import { webGpuAdapter } from "#src/services/scene/webGpuAdapter.fixture";
import { WINDRISE_START_MINUTES } from "#src/services/windrise/constants";
import { takeOne } from "@esposter/shared";
import { createPinia } from "pinia";
import { WebGPURenderer } from "three/webgpu";
import { assert, beforeEach, describe, expect, onTestFinished, test, vi } from "vitest";
import { render } from "vitest-browser-vue";
import { page } from "vitest/browser";

// The screenshot's pixels, and none where the browser gives no context to read them by
const readPixels = async (): Promise<ImageData | undefined> => {
  const screenshot = await page.screenshot({ save: false });
  const response = await fetch(`data:image/png;base64,${screenshot}`);
  const bitmap = await createImageBitmap(await response.blob());
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
  const context = canvas.getContext("2d");
  if (!context) return undefined;
  context.drawImage(bitmap, 0, 0);
  return context.getImageData(0, 0, bitmap.width, bitmap.height);
};
// The mean luminance of each block of the screenshot, from nought to one. A block is wider than a blade of grass sways,
// So the wind moves no block's mean far, while ground that has not arrived moves every block it is missing from
const readBlockLuminances = async (): Promise<number[]> => {
  const pixels = await readPixels();
  if (!pixels) return [];
  const { data, height, width } = pixels;
  const blockSize = 40;
  const luminances: number[] = [];
  for (let blockRow = 0; blockRow + blockSize <= height; blockRow += blockSize)
    for (let blockColumn = 0; blockColumn + blockSize <= width; blockColumn += blockSize) {
      let sum = 0;
      for (let row = blockRow; row < blockRow + blockSize; row++)
        for (let column = blockColumn; column < blockColumn + blockSize; column++) {
          const offset = (row * width + column) * 4;
          sum += takeOne(data, offset) + takeOne(data, offset + 1) + takeOne(data, offset + 2);
        }
      luminances.push(sum / (blockSize ** 2 * 3 * 255));
    }
  return luminances;
};

// When the last of a load step's measures since a moment ended, or negative infinity while none has
const readLoadStepEnd = (name: string, since: number): number =>
  Math.max(
    ...performance
      .getEntriesByName(`${LOAD_STEP_MEASURE_PREFIX}${name}`, "measure")
      .filter(({ startTime }) => startTime >= since)
      .map(({ duration, startTime }) => startTime + duration),
  );

// Resolves once a load step has ended, counting only a step that began after a moment
const waitForLoadStep = (name: string, since: number): Promise<void> =>
  new Promise((resolve) => {
    const observer = new PerformanceObserver(() => {
      if (!Number.isFinite(readLoadStepEnd(name, since))) return;
      observer.disconnect();
      resolve();
    });
    observer.observe({ type: "measure" });
  });

// A page of the given height, which the world's canvas takes its box from, removed once the case finishes
const appendPage = (height: string): HTMLElement => {
  const pageElement = document.createElement("div");
  pageElement.style.height = height;
  document.body.append(pageElement);
  onTestFinished(() => {
    pageElement.remove();
  });

  return pageElement;
};
// Asserts the page's canvas has an area, which a canvas with none cannot draw on
const expectCanvasArea = (): void => {
  const { height, width } = document.querySelector("canvas")?.getBoundingClientRect() ?? { height: 0, width: 0 };

  expect(height).toBeGreaterThan(0);
  expect(width).toBeGreaterThan(0);
};

const waitForFrames = async (frameCount: number): Promise<void> => {
  for (let frame = 0; frame < frameCount; frame++)
    /* oxlint-disable-next-line sequential-loops/no-await-in-loop -- Order is the contract: each frame lands after the
       one before it, so the frames are waited on in turn */
    await new Promise((resolve) => {
      requestAnimationFrame(resolve);
    });
};

describe.skipIf(!webGpuAdapter)("worldScreen", () => {
  // The world draws its first view in a headless browser slower than on a screen
  const timeoutMs = 60_000;
  // A second of frames, past what the ground of one view takes to stream in
  const settleFrameCount = 60;
  // Inside Liyue's outline at Bishui Plain, so Liyue is the region the start stands in and its data and ground are
  // Awaited
  const liyueStandPose = {
    fov: 45,
    heading: 56.9,
    pitch: -8,
    position: [-423.8, 192, -1961.5] as [number, number, number],
  };
  // Past what the first view's ground takes to stream in here without a region's
  const holdMs = 15_000;
  // Everfrozen Earth's reference (ParityReferenceMap's everfrozen-earth-location): Snezhnograd from the railway far
  // Below it, the city standing in the middle of the frame
  const everfrozenEarthPose = {
    fov: 45,
    heading: -137.6,
    pitch: 7.365,
    position: [6662.722, 18.868, -9048.637] as [number, number, number],
  };
  let globalOptions: { plugins: Pinia[] };
  let readiness: PromiseWithResolvers<void>;

  beforeEach(() => {
    globalOptions = { plugins: [createPinia()] };
    readiness = Promise.withResolvers<void>();
  });

  test(
    "is ready once the ground of its first view has arrived and its frame holds still",
    async () => {
      expect.hasAssertions();

      // The page's full height, which the world fills.
      // In the body's flow its host is as tall as its content.
      // A canvas with no height of its own takes its 2:1 intrinsic ratio, leaving the page white under the world
      const host = document.createElement("div");
      host.style.height = "100dvh";
      document.body.append(host);
      onTestFinished(() => {
        host.remove();
      });
      // The sky runs on in real time from the minute it is handed.
      // A slower load would read a later sky, a darker one at dusk.
      // Held at the first view's minute, the frame is the same on every machine
      await render(WorldScreen, {
        attrs: { onReady: readiness.resolve },
        container: host,
        global: globalOptions,
        props: { ...props, heldMinutes: WINDRISE_START_MINUTES },
      });
      await readiness.promise;
      const readyLuminances = await readBlockLuminances();
      await waitForFrames(settleFrameCount);
      const settledLuminances = await readBlockLuminances();
      // The water under a ground still streaming in differs from the ground by far more than the clouds, the
      // Ripples and the grass move in a second
      const meanDifference =
        readyLuminances.reduce(
          (sum, luminance, index) => sum + Math.abs(luminance - takeOne(settledLuminances, index)),
          0,
        ) / readyLuminances.length;

      // No bound on the frame's darkest tones tells a veil from none: the pinned frame's darkest twentieth reads
      // Far lower on a Windows GPU than on this Mac's Metal, so a bound set between a veiled and an unveiled reading on
      // One machine passes a veiled frame on the other. The world draws neither god rays nor bloom by construction,
      // In its post chain

      expect(meanDifference).toBeLessThan(0.02);
    },
    timeoutMs,
  );

  test(
    "is ready paused, as it loads under the opening, drawing only the frames it asks for",
    async () => {
      expect.hasAssertions();

      // The page's full height, which the world fills, so the canvas has an area to draw on
      const host = appendPage("100dvh");
      const renderSpy = vi.spyOn(WebGPURenderer.prototype, "render");
      onTestFinished(() => {
        renderSpy.mockRestore();
      });
      await render(WorldScreen, {
        attrs: { onReady: readiness.resolve },
        container: host,
        global: globalOptions,
        props: { ...props, isPaused: true },
      });
      await readiness.promise;

      // Ready on a drawn canvas: it has an area, and frames were drawn for its load
      expectCanvasArea();
      const framesAtReady = renderSpy.mock.calls.length;

      expect(framesAtReady).toBeGreaterThan(0);

      // Then the paused world draws no further frame
      await waitForFrames(settleFrameCount);

      expect(renderSpy).toHaveBeenCalledTimes(framesAtReady);
    },
    timeoutMs,
  );

  test(
    "is not ready paused in a host of no height, since a canvas with no area draws nothing",
    async () => {
      expect.hasAssertions();

      // A host with no height: the world's canvas takes its box from it and has no area to draw on
      const host = appendPage("0px");
      const onReady = vi.fn<() => void>();
      const since = performance.now();
      await render(WorldScreen, {
        attrs: { onReady },
        container: host,
        global: globalOptions,
        props: { ...props, isPaused: true },
      });
      // The session mounts once the tables are read, and its canvas then lays out with no area
      await waitForLoadStep("world-gate", since);
      await waitForFrames(settleFrameCount);

      expect(document.querySelector("canvas")).not.toBeNull();
      expect(onReady).not.toHaveBeenCalled();
    },
    timeoutMs,
  );

  test(
    "is ready once its host gets height, paused, after it had none",
    async () => {
      expect.hasAssertions();

      const host = appendPage("0px");
      const since = performance.now();
      await render(WorldScreen, {
        attrs: { onReady: readiness.resolve },
        container: host,
        global: globalOptions,
        props: { ...props, isPaused: true },
      });
      await waitForLoadStep("world-gate", since);
      await waitForFrames(settleFrameCount);
      host.style.height = "100dvh";
      await readiness.promise;

      expectCanvasArea();
    },
    timeoutMs,
  );

  test(
    "held screen reads its tables and mounts no session",
    async () => {
      expect.hasAssertions();

      const tablesRead = waitForLoadStep("world-gate", performance.now());
      await render(WorldScreen, { global: globalOptions, props: { ...props, isHeld: true, isPaused: true } });
      await tablesRead;
      await waitForFrames(settleFrameCount);

      expect(document.querySelector("canvas")).toBeNull();
    },
    timeoutMs,
  );

  test(
    "released screen opens its session",
    async () => {
      expect.hasAssertions();

      // The page's full height, which the world fills, so the session's canvas has an area to draw on
      const host = appendPage("100dvh");
      const renderSpy = vi.spyOn(WebGPURenderer.prototype, "render");
      onTestFinished(() => {
        renderSpy.mockRestore();
      });
      const tablesRead = waitForLoadStep("world-gate", performance.now());
      const { rerender } = await render(WorldScreen, {
        attrs: { onReady: readiness.resolve },
        container: host,
        global: globalOptions,
        props: { ...props, isHeld: true, isPaused: true },
      });
      await tablesRead;
      await rerender({ ...props, isHeld: false, isPaused: true });
      await readiness.promise;

      expect(document.querySelector("canvas")).not.toBeNull();

      expectCanvasArea();

      expect(renderSpy).not.toHaveBeenCalledTimes(0);
    },
    timeoutMs,
  );

  test(
    "is ready only once the region its start stands in has arrived, however late",
    async () => {
      expect.hasAssertions();

      const since = performance.now();
      // The page's full height, which the world fills. A scene canvas takes its box from its container, which draws
      // Nothing in a container with no height
      const host = document.createElement("div");
      host.style.height = "100dvh";
      document.body.append(host);
      onTestFinished(() => {
        host.remove();
      });
      // Liyue's read is held until the terrain is ready without it, or until long after its first view would have been
      const { promise: terrainReady, resolve: resolveTerrainReady } = Promise.withResolvers<void>();
      const observer = new PerformanceObserver((list) => {
        if (list.getEntriesByName(`${LOAD_STEP_MEASURE_PREFIX}terrain`).length > 0) resolveTerrainReady();
      });
      observer.observe({ type: "measure" });
      const held = Promise.race([
        terrainReady,
        new Promise((resolve) => {
          setTimeout(resolve, holdMs);
        }),
      ]);
      const { fetch } = window;
      const fetchSpy = vi.spyOn(window, "fetch").mockImplementation(async (input, init) => {
        if (typeof input !== "string" || !input.endsWith("/liyue.json")) return fetch(input, init);
        await held;
        return Response.json(liyueRegionJson);
      });
      onTestFinished(() => {
        observer.disconnect();
        fetchSpy.mockRestore();
      });
      await render(WorldScreen, {
        attrs: { onReady: readiness.resolve },
        container: host,
        global: globalOptions,
        props: { ...props, cameraPose: liyueStandPose },
      });
      await readiness.promise;

      // A terrain step never measured reads negative infinity, which passes any comparison, so it must be finite
      const terrainEnd = readLoadStepEnd("terrain", since);

      expect(Number.isFinite(terrainEnd)).toBe(true);
      expect(terrainEnd).toBeGreaterThanOrEqual(readLoadStepEnd("regions", since));
    },
    timeoutMs,
  );

  test(
    "night haze turns the far city blue",
    async () => {
      expect.hasAssertions();

      const host = appendPage("100dvh");
      await render(WorldScreen, {
        attrs: { onReady: readiness.resolve },
        container: host,
        global: globalOptions,
        props: { ...props, cameraPose: everfrozenEarthPose, heldMinutes: 0 },
      });
      await readiness.promise;
      const pixels = await readPixels();
      assert.exists(pixels);
      const { data, height, width } = pixels;
      // The city's walls and roofs, a small box about the frame's middle under the palace's spires
      const sums = { blue: 0, green: 0, red: 0 };
      for (let row = Math.round(height * 0.6); row < height * 0.68; row++)
        for (let column = Math.round(width / 2 - height * 0.1); column < width / 2 + height * 0.1; column++) {
          const offset = (row * width + column) * 4;
          sums.red += takeOne(data, offset);
          sums.green += takeOne(data, offset + 1);
          sums.blue += takeOne(data, offset + 2);
        }

      expect(sums.blue).toBeGreaterThan(sums.green);
      expect(sums.blue).toBeGreaterThan(sums.red * 2);
    },
    timeoutMs,
  );
});
