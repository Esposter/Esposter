import type { EngineInterface } from "claude-code";

import { readHome } from "../readHome";
import { getRecordsPath } from "./getRecordsPath";

// The records file under the person's home folder, the home read from the engine's environment lookup
export async function resolveRecordsPath($: EngineInterface): Promise<string> {
  return getRecordsPath(await readHome($));
}
