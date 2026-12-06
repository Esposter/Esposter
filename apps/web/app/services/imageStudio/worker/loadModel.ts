import type { ImageStudioLoadedModel } from "#src/models/imageStudio/ImageStudioLoadedModel";
import type { ImageStudioSession } from "#src/models/imageStudio/ImageStudioSession";
import type { ImageStudioSessionFiles } from "#src/models/imageStudio/ImageStudioSessionFiles";

import { configureOrtRuntime } from "#src/services/imageStudio/worker/configureOrtRuntime";
import { createPromptTokenizer } from "#src/services/imageStudio/worker/createPromptTokenizer";
import { createSession } from "#src/services/imageStudio/worker/createSession";
import { readHeldBlob } from "#src/services/imageStudio/worker/readHeldBlob";
import { releaseSessions } from "#src/services/imageStudio/worker/releaseSessions";
import { getResultAsync, noop } from "@esposter/shared";

export const loadModel = async (files: ImageStudioSessionFiles): Promise<ImageStudioLoadedModel> => {
  // The sessions made so far are kept, so a load that fails part way releases them rather than leaving them on the GPU
  const openedSessions: ImageStudioSession[] = [];
  return getResultAsync(async () => {
    await configureOrtRuntime(files.wasmParts);
    const decoder = await createSession(files.decoder);
    openedSessions.push(decoder);
    const denoiser = await createSession(files.denoiser);
    openedSessions.push(denoiser);
    const textEncoder = await createSession(files.textEncoder);
    openedSessions.push(textEncoder);
    const tokenize = createPromptTokenizer(await (await readHeldBlob(files.tokenizer.url)).text());
    return { release: () => releaseSessions(openedSessions), sessions: { decoder, denoiser, textEncoder }, tokenize };
  }).match(
    (model) => model,
    async (error) => {
      // A release that fails here is logged rather than thrown, so the load's own failure is the one reported
      await getResultAsync(() => releaseSessions(openedSessions)).match(noop, (releaseError) => {
        console.error("A session that failed to load did not release", { error: releaseError });
      });
      throw error;
    },
  );
};
