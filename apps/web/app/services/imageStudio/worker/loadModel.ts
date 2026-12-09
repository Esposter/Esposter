import type { ImageStudioGraphFiles } from "#src/models/imageStudio/ImageStudioGraphFiles";
import type { ImageStudioLoadedModel } from "#src/models/imageStudio/ImageStudioLoadedModel";
import type { ImageStudioSession } from "#src/models/imageStudio/ImageStudioSession";
import type { ImageStudioSessionFiles } from "#src/models/imageStudio/ImageStudioSessionFiles";

import { configureOrtRuntime } from "#src/services/imageStudio/worker/configureOrtRuntime";
import { createPromptTokenizer } from "#src/services/imageStudio/worker/createPromptTokenizer";
import { createSession } from "#src/services/imageStudio/worker/createSession";
import { readGzippedText } from "#src/services/imageStudio/worker/readGzippedText";
import { releaseSessions } from "#src/services/imageStudio/worker/releaseSessions";
import { getResultAsync, noop } from "@esposter/shared";

// The number of sessions a model holds, one for each graph
const SESSION_COUNT = 4;

// Reports each of the model's sessions as it lands, since the load takes long enough to be watched
export const loadModel = async (
  files: ImageStudioSessionFiles,
  onProgress?: (step: number, steps: number) => void,
): Promise<ImageStudioLoadedModel> => {
  // The sessions made so far are kept, so a load that fails part way releases them rather than leaving them on the GPU
  const openedSessions: ImageStudioSession[] = [];
  const openSession = async (graphFiles: ImageStudioGraphFiles) => {
    const session = await createSession(graphFiles);
    openedSessions.push(session);
    onProgress?.(openedSessions.length, SESSION_COUNT);
    return session;
  };
  return getResultAsync(async () => {
    await configureOrtRuntime(files.wasmParts);
    const decoder = await openSession(files.decoder);
    const denoiser = await openSession(files.denoiser);
    const encoder = await openSession(files.encoder);
    const textEncoder = await openSession(files.textEncoder);
    const tokenize = createPromptTokenizer(await readGzippedText(files.tokenizer.url));
    return {
      release: () => releaseSessions(openedSessions),
      sessions: { decoder, denoiser, encoder, textEncoder },
      tokenize,
    };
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
