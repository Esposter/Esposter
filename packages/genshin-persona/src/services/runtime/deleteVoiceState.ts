import { VoiceRequestType } from "#src/models/VoiceRequestType";
import { VOICE_STATE_PATHS } from "#src/services/constants";
import { connectVoiceServer } from "#src/services/server/connectVoiceServer";
import { rmSync } from "node:fs";

// A running synthesizer is stopped first, since the weights it holds open cannot be deleted under it
export const deleteVoiceState = async (): Promise<void> => {
  await connectVoiceServer({ type: VoiceRequestType.Stop });
  // The stopped process releases its files a moment after answering, which the retries cover
  for (const path of VOICE_STATE_PATHS) rmSync(path, { force: true, maxRetries: 10, recursive: true, retryDelay: 200 });
};
