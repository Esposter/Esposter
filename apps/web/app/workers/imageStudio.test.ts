// @vitest-environment node
import type { ImageStudioResponse } from "#src/models/imageStudio/ImageStudioResponse";
import type { ImageStudioSession } from "#src/models/imageStudio/ImageStudioSession";
import type { ImageStudioSessionFiles } from "#src/models/imageStudio/ImageStudioSessionFiles";
import type { Mock } from "vitest";

import { ImageStudioMethod } from "#src/models/imageStudio/ImageStudioMethod";
import { ImageStudioResponseType } from "#src/models/imageStudio/ImageStudioResponseType";
import { createMockCache } from "@esposter/db-mock/cache";
import { Tensor } from "onnxruntime-web/webgpu";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

// The sessions are fakes chosen by the graph's own bytes, which a suite writes as the graph's name
const { create } = vi.hoisted(() => ({ create: vi.fn<(graph: Uint8Array) => Promise<ImageStudioSession>>() }));

vi.mock(import("#src/services/imageStudio/createImageStudioSession"), () => ({ createImageStudioSession: create }));
vi.mock(import("#src/services/imageStudio/createPromptTokenizer"), () => ({ createPromptTokenizer: () => () => [0] }));

// Holds every file of the model in a cache, as a visit that downloaded it leaves the device
const holdFiles = async () => {
  const cache = createMockCache();
  await Promise.all(
    ["decoder", "denoiser", "textEncoder", "tokenizer"].map((name) =>
      cache.put(`https://a/${name}`, new Response(name)),
    ),
  );
  vi.stubGlobal("caches", { open: () => Promise.resolve(cache) });
};

// The worker attaches its listener as it loads, so each test loads a fresh copy against a fake worker scope
const loadWorker = async () => {
  const scope = {
    addEventListener: vi.fn<(type: string, listener: (event: MessageEvent) => void) => void>(),
    postMessage: vi.fn<(response: ImageStudioResponse) => void>(),
  };
  vi.stubGlobal("self", scope);
  await import("#src/workers/imageStudio");
  // Read after the worker loads, from the same module registry it registered its synchronized functions in
  const { waitForSynchronizedFunctions } = await import("@esposter/shared");
  const [, listener] = scope.addEventListener.mock.calls[0] ?? [];
  return {
    post: async (request: unknown) => {
      listener?.(new MessageEvent("message", { data: request }));
      await waitForSynchronizedFunctions();
    },
    scope,
  };
};

describe("imageStudio", () => {
  const SIZE = 8;
  const STEPS = 2;
  const PROMPT = "a";
  const LATENT_DIMENSIONS = [1, 16, 1, 1];
  const files: ImageStudioSessionFiles = {
    decoder: { externalData: [], graph: { path: "decoder.onnx", url: "https://a/decoder" } },
    denoiser: { externalData: [], graph: { path: "denoiser.onnx", url: "https://a/denoiser" } },
    textEncoder: { externalData: [], graph: { path: "textEncoder.onnx", url: "https://a/textEncoder" } },
    tokenizer: { path: "tokenizer.json", url: "https://a/tokenizer" },
  };
  const generateRequest = (id: number) => ({
    height: SIZE,
    id,
    loras: [],
    method: ImageStudioMethod.Generate,
    prompt: PROMPT,
    seed: 0,
    steps: STEPS,
    width: SIZE,
  });
  const createVelocity = () => new Tensor("float32", new Float32Array(16), LATENT_DIMENSIONS);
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
        return Promise.resolve({
          image: new Tensor("float32", new Float32Array(3 * SIZE * SIZE).fill(-1), [1, 3, SIZE, SIZE]),
        });
      };
      return Promise.resolve({ release: () => Promise.resolve(), run });
    });
    fetchSpy = vi.fn<typeof fetch>(() => Promise.reject(new Error("the test made a request")));
    vi.stubGlobal("fetch", fetchSpy);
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
    expect(create).toHaveBeenCalledTimes(3);
    expect(scope.postMessage).toHaveBeenCalledExactlyOnceWith({ id: 1, type: ImageStudioResponseType.Loaded });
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
    denoiserRun = () => Promise.reject(new Error("GPU device lost"));
    await post(generateRequest(2));

    expect(scope.postMessage).toHaveBeenLastCalledWith({
      errorMessage: expect.stringContaining("smaller size"),
      id: 2,
      type: ImageStudioResponseType.Error,
    });

    // The lost sessions are not run again: the next generation creates its sessions anew
    denoiserRun = () => Promise.resolve({ velocity: createVelocity() });
    await post(generateRequest(3));

    expect(create).toHaveBeenCalledTimes(6);
    expect(scope.postMessage).toHaveBeenLastCalledWith({
      id: 3,
      image: expect.anything(),
      type: ImageStudioResponseType.Image,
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
    expect(scope.postMessage).toHaveBeenCalledExactlyOnceWith({
      errorMessage: expect.stringContaining("out of memory"),
      id: 1,
      type: ImageStudioResponseType.Error,
    });
  });
});
