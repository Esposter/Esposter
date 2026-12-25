import { VoiceRequestType } from "#src/models/VoiceRequestType";
import { readPersonaCard } from "#src/services/cards/readPersonaCard";
import { parseHookInput } from "#src/services/hooks/parseHookInput";
import { readStdin } from "#src/services/hooks/readStdin";
import { registerQuietExit } from "#src/services/hooks/registerQuietExit";
import { readVoiceLanguage } from "#src/services/language/readVoiceLanguage";
import { checkIsSilent } from "#src/services/playback/checkIsSilent";
import { deliverVoiceRequest } from "#src/services/server/deliverVoiceRequest";
import { getSpeechRequest } from "#src/services/server/getSpeechRequest";
import { readSessionCharacterName } from "#src/services/session/readSessionCharacterName";

// The MessageDisplay hook, run on every flushed piece of a reply and waited on by the display, so it does the least
// A hook can: the gates, which are file reads, and the piece's markdown handed to the synthesizer. The piece goes
// Whole, one with no spoken line in it too, since the pieces of a reply are numbered and the synthesizer reads them
// In order however the hooks, which run concurrently, deliver them. Nothing here waits for the engine: a
// Synthesizer that is not running costs a spawn and a node start to its bind, and the load is its own
registerQuietExit();
const language = readVoiceLanguage();
if (language && !checkIsSilent()) {
  const input = await readStdin();
  const {
    delta = "",
    final: isFinal = false,
    index = 0,
    message_id: messageId = "",
    session_id: sessionId = "",
    turn_id: turnId = "",
  } = parseHookInput(input);
  const name = readSessionCharacterName(sessionId);
  if (name) {
    const personaCard = await readPersonaCard(name);
    const request = getSpeechRequest(VoiceRequestType.Speak, name, personaCard, language, delta, {
      index,
      isFinal,
      messageId,
      turnId,
    });
    await deliverVoiceRequest(request);
  }
}
