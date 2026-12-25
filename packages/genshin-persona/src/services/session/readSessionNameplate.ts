import type { Nameplate } from "#src/models/Nameplate";

import { readInterfaceLanguage } from "#src/services/language/readInterfaceLanguage";
import { readGenshinDbVersion } from "#src/services/roster/readGenshinDbVersion";
import { readRosterCache } from "#src/services/roster/readRosterCache";
import { findSessionPickRecord } from "#src/services/selection/findSessionPickRecord";
import { readPickRecords } from "#src/services/selection/readPickRecords";
import { getSessionNameplate } from "#src/services/session/getSessionNameplate";
import { readPin } from "#src/services/session/readPin";

// The session's character off the state files and the roster cache, never the game data, which costs the better part
// Of a second to load: the session's record, else the pin, else the birthday pick standing in while the start hook is
// Still recording, and whether it was the session's own record. A session that has no cache yet is the first on a
// Machine, and its start hook is writing one
export const readSessionNameplate = (sessionId: string): { isRecorded: boolean; nameplate: Nameplate } | undefined => {
  const today = Temporal.Now.plainDateISO();
  const version = readGenshinDbVersion();
  const roster = readRosterCache(version, readInterfaceLanguage()) ?? [];
  const pickRecords = readPickRecords();
  const nameplate = getSessionNameplate(pickRecords, readPin(), roster, sessionId, today);
  if (!nameplate) return undefined;

  const isRecorded = findSessionPickRecord(pickRecords, sessionId) !== undefined;
  return { isRecorded, nameplate };
};
