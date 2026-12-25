import type { Character } from "#src/models/Character";
import type { SessionPick } from "#src/models/SessionPick";

import { findCharacterByName } from "#src/services/roster/findCharacterByName";
import { findSessionPickRecord } from "#src/services/selection/findSessionPickRecord";
import { pickCurrentCharacter } from "#src/services/selection/pickCurrentCharacter";
import { readPickRecords } from "#src/services/selection/readPickRecords";
import { readPin } from "#src/services/session/readPin";
import { recordSessionCharacter } from "#src/services/session/recordSessionCharacter";

// The character this session already has wins outright — recorded against the session id, so a compact or a resume
// Under the same id keeps the character the conversation started with after midnight, and a `use` or `pin` made inside
// It holds — then the pin decides what a new session is given, then a fresh pick; whichever it is, the session records
// It. No session id means no session: what a session starting now would be given, recorded nowhere
export const resolveSessionCharacter = async (
  roster: Character[],
  sessionId: string,
  today: Temporal.PlainDate,
): Promise<SessionPick | undefined> => {
  const sessionRecord = sessionId ? findSessionPickRecord(readPickRecords(), sessionId) : undefined;
  const knownCharacter = findCharacterByName(roster, sessionRecord?.name ?? "");
  if (knownCharacter) return { character: knownCharacter, loreFailure: "" };

  const pin = readPin();
  const pinnedCharacter = findCharacterByName(roster, pin?.name ?? "");
  const pick = pinnedCharacter
    ? { character: pinnedCharacter, loreFailure: "" }
    : await pickCurrentCharacter(roster, today);
  if (pick && sessionId) recordSessionCharacter(pick.character, sessionId, today.toString());
  return pick;
};
