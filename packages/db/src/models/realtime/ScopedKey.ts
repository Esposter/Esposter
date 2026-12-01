import type { ReadSetLevel } from "#src/models/realtime/ReadSetLevel";

export interface ScopedKey {
  level: ReadSetLevel;
  occurrence: string;
}
