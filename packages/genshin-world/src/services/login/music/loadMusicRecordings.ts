import type { Music } from "genshin-engine";

import { getLoginRecordingUrl } from "#src/services/login/music/getLoginRecordingUrl";
import { getResultAsync } from "@esposter/shared";
import { readHostedAssetFile } from "hosted-assets";

// Every recording a piece's voices play, read by file from the hosted game data's lock through the hosted cache, so the
// Preload finds each one held, and decoded once. A context Decodes at its own rate and a buffer source resamples
// Whatever it plays, so any context the piece plays or renders through can decode them
export const loadMusicRecordings = async (
  context: BaseAudioContext,
  { segments }: Music,
  gameDataBaseUrl: string,
  onError?: (error: Error) => void,
): Promise<Map<string, AudioBuffer>> => {
  const files = new Set(
    segments.flatMap(({ voices }) => voices.flatMap(({ instrument }) => instrument.recordings.map(({ file }) => file))),
  );
  const buffers = new Map<string, AudioBuffer>();
  await Promise.all(
    Array.from(files, (file) =>
      getResultAsync(async () => {
        const blob = await readHostedAssetFile(getLoginRecordingUrl(gameDataBaseUrl, file));
        return context.decodeAudioData(await blob.arrayBuffer());
      }).match(
        (buffer) => {
          buffers.set(file, buffer);
        },
        (error) => {
          // Live playback can keep the other instruments. Offline comparisons need every requested recording.
          if (!onError) throw error;
          onError(error);
        },
      ),
    ),
  );
  return buffers;
};
