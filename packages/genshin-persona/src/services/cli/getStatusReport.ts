import type { GenshinContext } from "#src/models/GenshinContext";
import type { StatusReport } from "#src/models/StatusReport";

import { getLanguageDisplayName } from "#src/generated/genshinText/services/getLanguageDisplayName";
import { readReplyLanguage } from "#src/services/language/readReplyLanguage";
import { readVoiceLanguage } from "#src/services/language/readVoiceLanguage";
import { checkIsMuted } from "#src/services/playback/checkIsMuted";
import { readVolume } from "#src/services/playback/readVolume";
import { checkIsRuntimeInstalled } from "#src/services/runtime/checkIsRuntimeInstalled";
import { readVoiceDevice } from "#src/services/runtime/readVoiceDevice";
import { readPin } from "#src/services/session/readPin";
import { resolveSessionCharacter } from "#src/services/session/resolveSessionCharacter";

// Every knob in one read, for the verbs that report rather than change: the status verb, and either language verb
// Given no argument
export const getStatusReport = async ({
  language,
  roster,
  sessionId,
  today,
}: GenshinContext): Promise<StatusReport> => {
  const pin = readPin();
  const pick = sessionId ? await resolveSessionCharacter(roster, sessionId, today) : undefined;
  const replyLanguage = readReplyLanguage();
  return {
    displayName: pick?.character.displayName ?? pin?.displayName ?? "",
    interfaceLanguage: getLanguageDisplayName(language, language),
    isFromSessionRecord: Boolean(pick),
    isMuted: checkIsMuted(),
    isReplyLanguageCascaded: !replyLanguage,
    isRuntimeInstalled: checkIsRuntimeInstalled(),
    pinnedName: pin?.name ?? "",
    replyLanguage: getLanguageDisplayName(replyLanguage ?? language, language),
    voiceDevice: readVoiceDevice(),
    voiceLanguage: readVoiceLanguage(),
    volume: readVolume(),
  };
};
