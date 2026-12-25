import { readStdinSessionId } from "#src/services/hooks/readStdinSessionId";
import { registerQuietExit } from "#src/services/hooks/registerQuietExit";
import { formatNameplate } from "#src/services/session/formatNameplate";
import { readSessionNameplate } from "#src/services/session/readSessionNameplate";

// A status line command a person names in their own settings, since no plugin can set one: the session's nameplate.
// Claude Code hands it the session's id on stdin as it does a hook
registerQuietExit();
const sessionId = await readStdinSessionId();
const sessionNameplate = readSessionNameplate(sessionId);
if (sessionNameplate) console.log(formatNameplate(sessionNameplate.nameplate));
