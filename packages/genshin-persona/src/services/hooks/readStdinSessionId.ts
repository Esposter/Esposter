import { parseHookInput } from "#src/services/hooks/parseHookInput";
import { readStdin } from "#src/services/hooks/readStdin";

export const readStdinSessionId = async (): Promise<string> => {
  const { session_id: sessionId = "" } = parseHookInput(await readStdin());
  return sessionId;
};
