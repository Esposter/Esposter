import type { LocalizationStrings } from "#src/models/LocalizationStrings";

import { readVoiceLanguage } from "#src/services/language/readVoiceLanguage";
import { checkIsMuted } from "#src/services/playback/checkIsMuted";
import { readVolume } from "#src/services/playback/readVolume";
import { readVoiceDevice } from "#src/services/runtime/readVoiceDevice";

// One line of the welcome about the voice, off the state files alone, and "" until the voice verb has set a dub
// Up: a person who never ran it has nothing to be told about
export const readVoiceRemark = (strings: LocalizationStrings): string => {
  const dub = readVoiceLanguage();
  return dub ? strings.voiceRemark(dub, readVoiceDevice(), checkIsMuted(), readVolume()) : "";
};
