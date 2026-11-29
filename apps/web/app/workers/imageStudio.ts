import type { ImageStudioGraphFiles } from "#src/models/imageStudio/ImageStudioGraphFiles";
import type { ImageStudioRequest } from "#src/models/imageStudio/ImageStudioRequest";
import type { ImageStudioResponse } from "#src/models/imageStudio/ImageStudioResponse";
import type { ImageStudioSession } from "#src/models/imageStudio/ImageStudioSession";
import type { ImageStudioSessionFiles } from "#src/models/imageStudio/ImageStudioSessionFiles";
import type { ImageDiffusionSessions } from "image-diffusion";

import { ImageStudioMethod } from "#src/models/imageStudio/ImageStudioMethod";
import { ImageStudioResponseType } from "#src/models/imageStudio/ImageStudioResponseType";
import { createImageStudioSession } from "#src/services/imageStudio/createImageStudioSession";
import { createLoraFeeds } from "#src/services/imageStudio/createLoraFeeds";
import { createPromptTokenizer } from "#src/services/imageStudio/createPromptTokenizer";
import { imageStudioLoraSlots } from "#src/services/imageStudio/imageStudioLoraSlots";
import { getResultAsync, getSynchronizedFunction, InvalidOperationError, Operation } from "@esposter/shared";
import { HOSTED_ASSETS_CACHE_NAME } from "hosted-assets";
import { fillLoraSlots, generateImage } from "image-diffusion";

type GenerateRequest = Extract<ImageStudioRequest, { method: typeof ImageStudioMethod.Generate }>;

// The model as the worker holds it: its three sessions, which release together, and the tokenizer its prompts use
interface LoadedModel {
  release: () => Promise<void>;
  sessions: ImageDiffusionSessions;
  tokenize: (prompt: string) => number[];
}

type LoadRequest = Extract<ImageStudioRequest, { method: typeof ImageStudioMethod.Load }>;
type QueuedRequest = Exclude<ImageStudioRequest, { method: typeof ImageStudioMethod.Cancel }>;

// The files the last load named, which a generation creates its sessions from again once a device has lost them
let loadedFiles: ImageStudioSessionFiles | undefined;
let loadedModel: LoadedModel | undefined;
// The generations running, by their request id, so a cancel reaches the one it names
const generations = new Map<number, AbortController>();

// A file the cache holds, read from it. A file it does not hold is an error, since nothing here may download one
const readHeldBlob = async (url: string): Promise<Blob> => {
  const cache = await caches.open(HOSTED_ASSETS_CACHE_NAME);
  const held = await cache.match(url);
  if (held === undefined) throw new InvalidOperationError(Operation.Read, url, "is not held on this device");
  return held.blob();
};

// A graph is created from its own bytes, while its weight files are handed over as blobs, so the weights are read from
// The cache as the session takes them rather than copied into the worker's memory first
const createSession = async ({ externalData, graph }: ImageStudioGraphFiles): Promise<ImageStudioSession> => {
  const graphBytes = new Uint8Array(await (await readHeldBlob(graph.url)).arrayBuffer());
  return createImageStudioSession(
    graphBytes,
    await Promise.all(externalData.map(async ({ path, url }) => ({ data: await readHeldBlob(url), path }))),
  );
};

const releaseSessions = async (sessions: ImageStudioSession[]): Promise<void> => {
  await Promise.all(sessions.map((session) => session.release()));
};

const loadModel = async (files: ImageStudioSessionFiles): Promise<LoadedModel> => {
  // The sessions made so far are kept, so a load that fails part way releases them rather than leaving them on the GPU
  const openedSessions: ImageStudioSession[] = [];
  return getResultAsync(async () => {
    const decoder = await createSession(files.decoder);
    openedSessions.push(decoder);
    const denoiser = await createSession(files.denoiser);
    openedSessions.push(denoiser);
    const textEncoder = await createSession(files.textEncoder);
    openedSessions.push(textEncoder);
    const tokenize = createPromptTokenizer(await (await readHeldBlob(files.tokenizer.url)).text());
    return {
      release: () => releaseSessions([decoder, denoiser, textEncoder]),
      sessions: { decoder, denoiser, textEncoder },
      tokenize,
    };
  }).match(
    (model) => model,
    async (error) => {
      await releaseSessions(openedSessions);
      throw error;
    },
  );
};

const releaseLoadedModel = async (): Promise<void> => {
  const model = loadedModel;
  loadedModel = undefined;
  await model?.release();
};

// The loaded model, or one created again from the files the last load named when a device has taken the sessions
const getLoadedModel = async (): Promise<LoadedModel> => {
  if (loadedModel === undefined) {
    if (loadedFiles === undefined)
      throw new InvalidOperationError(Operation.Read, "image studio model", "is not loaded");

    loadedModel = await loadModel(loadedFiles);
  }
  return loadedModel;
};

const respond = (response: ImageStudioResponse): void => {
  // oxlint-disable-next-line unicorn/require-post-message-target-origin -- a Worker's postMessage takes no origin
  self.postMessage(response);
};

const load = async ({ files, id }: LoadRequest): Promise<void> => {
  await getResultAsync(async () => {
    await releaseLoadedModel();
    loadedFiles = files;
    loadedModel = await loadModel(files);
  }).match(
    () => {
      respond({ id, type: ImageStudioResponseType.Loaded });
    },
    ({ message }) => {
      respond({ errorMessage: message, id, type: ImageStudioResponseType.Error });
    },
  );
};

const generate = async ({ height, id, loras, prompt, seed, steps, width }: GenerateRequest): Promise<void> => {
  const controller = new AbortController();
  generations.set(id, controller);
  await getResultAsync(async () => {
    const model = await getLoadedModel();
    return getResultAsync(() =>
      generateImage({
        denoiserFeeds: createLoraFeeds(fillLoraSlots(loras), imageStudioLoraSlots),
        height,
        onProgress: (step, totalSteps) => {
          respond({ id, step, steps: totalSteps, type: ImageStudioResponseType.Progress });
        },
        prompt,
        seed,
        sessions: model.sessions,
        signal: controller.signal,
        steps,
        tokenize: model.tokenize,
        width,
      }),
    ).match(
      (image) => image,
      async (error) => {
        // A cancelled generation keeps the model, since the reader stopped it and the device did nothing wrong
        if (controller.signal.aborted) throw error;
        // A generation the GPU failed is the one a lost device or an allocation it refused leaves behind, so the
        // Sessions are dropped and the next generation creates them again
        await releaseLoadedModel();
        throw new InvalidOperationError(
          Operation.Create,
          generate.name,
          "the GPU stopped the generation, so try a smaller size and generate again",
        );
      },
    );
  }).match(
    (image) => {
      respond({ id, image, type: ImageStudioResponseType.Image });
    },
    ({ message }) => {
      if (controller.signal.aborted) respond({ id, type: ImageStudioResponseType.Cancelled });
      else respond({ errorMessage: message, id, type: ImageStudioResponseType.Error });
    },
  );
  generations.delete(id);
};

const handleRequest = getSynchronizedFunction(async (request: QueuedRequest) => {
  if (request.method === ImageStudioMethod.Load) await load(request);
  else await generate(request);
});

// A cancel is answered at once, not queued behind the generation it stops, so it stays out of the queue
self.addEventListener("message", (event: MessageEvent<ImageStudioRequest>) => {
  const request = event.data;
  if (request.method === ImageStudioMethod.Cancel) generations.get(request.id)?.abort();
  else handleRequest(request);
});
