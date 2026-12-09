import type { ImageStudioSession } from "#src/models/imageStudio/ImageStudioSession";
import type { ImageStudioSessionFiles } from "#src/models/imageStudio/ImageStudioSessionFiles";
import type { Mock } from "vitest";

import { ImageStudioMethod } from "#src/models/imageStudio/ImageStudioMethod";
import { ImageStudioResponseType } from "#src/models/imageStudio/ImageStudioResponseType";
import {
  GPU_STOPPED_MESSAGE,
  NEGATIVE_PROMPT,
  NEGATIVE_PROMPT_TOO_LONG_MESSAGE,
  PROMPT_TOO_LONG_MESSAGE,
} from "#src/services/imageStudio/constants";
import { stubGpuDevice } from "#src/services/imageStudio/worker/stubGpuDevice.test";
import { loadWorkerScope } from "#src/workers/loadWorkerScope.test";
import { createMockCache } from "@esposter/db-mock/cache";
import { flushPromises } from "@vue/test-utils";
import { GUIDANCE_SCALE, IMAGE_SIZE_STEP, LATENT_CHANNELS, MAX_PROMPT_TOKENS } from "image-diffusion";
import { Tensor } from "onnxruntime-web/webgpu";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

// The sessions are fakes chosen by the graph's own bytes, which a suite writes as the graph's name
const { create, picturePixels, tokenCount } = vi.hoisted(() => ({
  create: vi.fn<(graph: Uint8Array) => Promise<ImageStudioSession>>(),
  // The picture's pixels, which the canvas draws; a suite sets what the draw resolves to
  picturePixels: vi.fn<(file: File, size: number) => Promise<Uint8ClampedArray>>(),
  // How many tokens the tokenizer makes of a text, a single one unless a test says otherwise
  tokenCount: vi.fn<(text: string) => number>(() => 1),
}));

vi.mock(import("#src/services/imageStudio/worker/createImageStudioSession"), () => ({
  createImageStudioSession: create,
}));
vi.mock(import("#src/services/imageStudio/worker/createPromptTokenizer"), () => ({
  createPromptTokenizer: () => (text: string) => Array.from({ length: tokenCount(text) }, () => 0),
}));
vi.mock(import("#src/services/imageStudio/worker/readGzippedText"), () => ({
  readGzippedText: () => Promise.resolve("{}"),
}));
vi.mock(import("#src/services/imageStudio/toPicturePixels"), () => ({ toPicturePixels: picturePixels }));

// Holds every file of the model in a cache, as a visit that downloaded it leaves the device
const holdFiles = async () => {
  const cache = createMockCache();
  await Promise.all(
    ["decoder", "denoiser", "encoder", "textEncoder", "tokenizer", "wasmPart0", "wasmPart1"].map((name) =>
      cache.put(`https://a/${name}`, new Response(name)),
    ),
  );
  vi.stubGlobal("caches", { open: () => Promise.resolve(cache) });
};

const loadWorker = async () => {
  const { listener, scope } = await loadWorkerScope(() => import("#src/workers/imageStudio"));
  // Read after the worker loads, from the same module registry it registered its synchronized functions in
  const { waitForSynchronizedFunctions } = await import("@esposter/shared");
  // Sends without waiting, for a request that must arrive while another still runs
  const send = (request: unknown) => listener?.(new MessageEvent("message", { data: request }));
  return {
    post: async (request: unknown) => {
      send(request);
      await waitForSynchronizedFunctions();
    },
    scope,
    send,
    waitForSynchronizedFunctions,
  };
};

describe("imageStudio", () => {
  const SIZE = IMAGE_SIZE_STEP;
  const STEPS = 2;
  const PROMPT = "a";
  const LATENT_DIMENSIONS = [1, LATENT_CHANNELS, 2, 2];
  const files: ImageStudioSessionFiles = {
    decoder: { externalData: [], graph: { path: "decoder.onnx", url: "https://a/decoder" } },
    denoiser: { externalData: [], graph: { path: "denoiser.onnx", url: "https://a/denoiser" } },
    encoder: { externalData: [], graph: { path: "encoder.onnx", url: "https://a/encoder" } },
    textEncoder: { externalData: [], graph: { path: "textEncoder.onnx", url: "https://a/textEncoder" } },
    tokenizer: { path: "tokenizer.json", url: "https://a/tokenizer" },
    wasmParts: [
      { path: "ort-wasm-simd-threaded.asyncify.part0.wasm", url: "https://a/wasmPart0" },
      { path: "ort-wasm-simd-threaded.asyncify.part1.wasm", url: "https://a/wasmPart1" },
    ],
  };
  const generateRequest = (id: number) => ({
    guidanceScale: GUIDANCE_SCALE,
    height: SIZE,
    id,
    method: ImageStudioMethod.Generate,
    negativePrompt: NEGATIVE_PROMPT,
    prompt: PROMPT,
    seed: 0,
    steps: STEPS,
    width: SIZE,
  });
  const createVelocity = () => new Tensor("float32", new Float32Array(LATENT_CHANNELS * 4), LATENT_DIMENSIONS);
  let denoiserRun: ImageStudioSession["run"];
  let fetchSpy: Mock<typeof fetch>;

  beforeEach(() => {
    vi.resetModules();
    denoiserRun = () => Promise.resolve({ velocity: createVelocity() });
    create.mockReset();
    create.mockImplementation((graph) => {
      const name = new TextDecoder().decode(graph);
      const run: ImageStudioSession["run"] = (feeds) => {
        if (name === "denoiser") return denoiserRun(feeds);
        if (name === "textEncoder")
          return Promise.resolve({ prompt_embeds: new Tensor("float32", new Float32Array(1), [1, 1, 1]) });
        if (name === "encoder")
          return Promise.resolve({
            latent: new Tensor("float32", new Float32Array(LATENT_CHANNELS * 4), LATENT_DIMENSIONS),
          });
        return Promise.resolve({
          image: new Tensor("float32", new Float32Array(3 * SIZE * SIZE).fill(-1), [1, 3, SIZE, SIZE]),
        });
      };
      return Promise.resolve({ release: () => Promise.resolve(), run });
    });
    fetchSpy = vi.fn<typeof fetch>(() => Promise.reject(new Error("request")));
    vi.stubGlobal("fetch", fetchSpy);
    stubGpuDevice();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  test("a second visit loads the model without downloading it", async () => {
    expect.hasAssertions();

    await holdFiles();
    const { post, scope } = await loadWorker();
    await post({ files, id: 1, method: ImageStudioMethod.Load });

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(create).toHaveBeenCalledTimes(4);
    expect(scope.postMessage.mock.calls).toStrictEqual([
      [{ id: 1, step: 1, steps: 4, type: ImageStudioResponseType.Progress }],
      [{ id: 1, step: 2, steps: 4, type: ImageStudioResponseType.Progress }],
      [{ id: 1, step: 3, steps: 4, type: ImageStudioResponseType.Progress }],
      [{ id: 1, step: 4, steps: 4, type: ImageStudioResponseType.Progress }],
      [{ id: 1, type: ImageStudioResponseType.Loaded }],
    ]);
  });

  test("generating sends no request", async () => {
    expect.hasAssertions();

    await holdFiles();
    const { post, scope } = await loadWorker();
    await post({ files, id: 1, method: ImageStudioMethod.Load });
    await post(generateRequest(2));

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(scope.postMessage).toHaveBeenLastCalledWith({
      id: 2,
      image: expect.anything(),
      type: ImageStudioResponseType.Image,
    });
  });

  test("a lost GPU device fails the generation with a message", async () => {
    expect.hasAssertions();

    await holdFiles();
    const { post, scope } = await loadWorker();
    await post({ files, id: 1, method: ImageStudioMethod.Load });
    denoiserRun = () => Promise.reject(new Error("device lost"));
    await post(generateRequest(2));

    expect(scope.postMessage).toHaveBeenLastCalledWith({
      errorMessage: GPU_STOPPED_MESSAGE,
      id: 2,
      type: ImageStudioResponseType.Error,
    });

    // The lost sessions are not run again: the next generation creates its sessions anew
    denoiserRun = () => Promise.resolve({ velocity: createVelocity() });
    await post(generateRequest(3));

    expect(create).toHaveBeenCalledTimes(8);
    expect(scope.postMessage).toHaveBeenLastCalledWith({
      id: 3,
      image: expect.anything(),
      type: ImageStudioResponseType.Image,
    });
  });

  test("the worker draws a picture at the image's size, and the image starts from it", async () => {
    expect.hasAssertions();

    picturePixels.mockResolvedValue(new Uint8ClampedArray(SIZE * SIZE * 4));
    await holdFiles();
    const { post, scope } = await loadWorker();
    await post({ files, id: 1, method: ImageStudioMethod.Load });
    const file = new File([], "picture.png", { type: "image/png" });
    await post({ ...generateRequest(2), picture: { file, strength: 0.5 } });

    expect(picturePixels).toHaveBeenCalledExactlyOnceWith(file, SIZE);
    expect(scope.postMessage).toHaveBeenLastCalledWith({
      id: 2,
      image: expect.anything(),
      type: ImageStudioResponseType.Image,
    });
  });

  // The picture is still being read when the cancel arrives, so the generation must stop before its first step
  test("a cancel that arrives while the picture is read stops the generation before it runs", async () => {
    expect.hasAssertions();

    const pixels = Promise.withResolvers<Uint8ClampedArray>();
    picturePixels.mockReturnValue(pixels.promise);
    await holdFiles();
    const { post, scope, send, waitForSynchronizedFunctions } = await loadWorker();
    await post({ files, id: 1, method: ImageStudioMethod.Load });
    send({ ...generateRequest(2), picture: { file: new File([], "picture.png"), strength: 0.5 } });
    send({ id: 2, method: ImageStudioMethod.Cancel });
    pixels.resolve(new Uint8ClampedArray(SIZE * SIZE * 4));
    await waitForSynchronizedFunctions();

    expect(scope.postMessage).toHaveBeenLastCalledWith({ id: 2, type: ImageStudioResponseType.Cancelled });
  });

  test("a prompt past the encoder's limit is refused with the prompt's message, and the model stays", async () => {
    expect.hasAssertions();

    await holdFiles();
    const { post, scope } = await loadWorker();
    await post({ files, id: 1, method: ImageStudioMethod.Load });
    const createdBefore = create.mock.calls.length;
    tokenCount.mockReturnValueOnce(MAX_PROMPT_TOKENS + 1);
    await post(generateRequest(2));

    expect(scope.postMessage).toHaveBeenLastCalledWith({
      errorMessage: PROMPT_TOO_LONG_MESSAGE,
      id: 2,
      type: ImageStudioResponseType.Error,
    });
    expect(create).toHaveBeenCalledTimes(createdBefore);
  });

  test("a negative prompt past the encoder's limit is refused with the negative prompt's message", async () => {
    expect.hasAssertions();

    await holdFiles();
    const { post, scope } = await loadWorker();
    await post({ files, id: 1, method: ImageStudioMethod.Load });
    // The prompt is counted first, then the negative prompt
    tokenCount.mockReturnValueOnce(1).mockReturnValueOnce(MAX_PROMPT_TOKENS + 1);
    await post(generateRequest(2));

    expect(scope.postMessage).toHaveBeenLastCalledWith({
      errorMessage: NEGATIVE_PROMPT_TOO_LONG_MESSAGE,
      id: 2,
      type: ImageStudioResponseType.Error,
    });
  });

  test("a session that will not release leaves the load's own failure reported", async () => {
    expect.hasAssertions();

    await holdFiles();
    const { post, scope } = await loadWorker();
    create
      .mockResolvedValueOnce({
        release: () => Promise.reject(new Error("release refused")),
        run: () => Promise.resolve({}),
      })
      .mockRejectedValueOnce(new Error("out of memory"));
    await post({ files, id: 1, method: ImageStudioMethod.Load });

    expect(scope.postMessage).toHaveBeenLastCalledWith({
      errorMessage: "out of memory",
      id: 1,
      type: ImageStudioResponseType.Error,
    });
  });

  test("a load that fails part way releases the sessions it made", async () => {
    expect.hasAssertions();

    await holdFiles();
    const { post, scope } = await loadWorker();
    const release = vi.fn<() => Promise<void>>(() => Promise.resolve());
    // The decoder is made, and the denoiser is refused the memory it needs
    create
      .mockResolvedValueOnce({ release, run: () => Promise.resolve({}) })
      .mockRejectedValueOnce(new Error("out of memory"));
    await post({ files, id: 1, method: ImageStudioMethod.Load });

    expect(release).toHaveBeenCalledExactlyOnceWith();
    expect(scope.postMessage).toHaveBeenLastCalledWith({
      errorMessage: "out of memory",
      id: 1,
      type: ImageStudioResponseType.Error,
    });
  });

  test("a load waits for the generation running before it", async () => {
    expect.hasAssertions();

    await holdFiles();
    const { post, scope, send, waitForSynchronizedFunctions } = await loadWorker();
    await post({ files, id: 1, method: ImageStudioMethod.Load });
    const { promise: running, resolve: run } = Promise.withResolvers<void>();
    const { promise: held, resolve: release } = Promise.withResolvers<void>();
    denoiserRun = async () => {
      run();
      await held;
      return { velocity: createVelocity() };
    };
    send(generateRequest(2));
    await running;
    // Other files, so the load would release the sessions the generation is running on
    send({ files: { ...files, tokenizer: files.decoder.graph }, id: 3, method: ImageStudioMethod.Load });
    await flushPromises();
    release();
    await waitForSynchronizedFunctions();

    expect(scope.postMessage.mock.calls).toStrictEqual([
      [{ id: 1, step: 1, steps: 4, type: ImageStudioResponseType.Progress }],
      [{ id: 1, step: 2, steps: 4, type: ImageStudioResponseType.Progress }],
      [{ id: 1, step: 3, steps: 4, type: ImageStudioResponseType.Progress }],
      [{ id: 1, step: 4, steps: 4, type: ImageStudioResponseType.Progress }],
      [{ id: 1, type: ImageStudioResponseType.Loaded }],
      [{ id: 2, step: 1, steps: STEPS, type: ImageStudioResponseType.Progress }],
      [{ id: 2, step: 2, steps: STEPS, type: ImageStudioResponseType.Progress }],
      [{ id: 2, image: expect.anything(), type: ImageStudioResponseType.Image }],
      [{ id: 3, step: 1, steps: 4, type: ImageStudioResponseType.Progress }],
      [{ id: 3, step: 2, steps: 4, type: ImageStudioResponseType.Progress }],
      [{ id: 3, step: 3, steps: 4, type: ImageStudioResponseType.Progress }],
      [{ id: 3, step: 4, steps: 4, type: ImageStudioResponseType.Progress }],
      [{ id: 3, type: ImageStudioResponseType.Loaded }],
    ]);
  });
});
