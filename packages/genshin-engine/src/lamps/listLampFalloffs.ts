import type { Lamp } from "#src/models/lamps/Lamp";
import type { LampKey } from "#src/models/lamps/LampKey";

// The falloffs lamps fade by, each once, and which of them each lamp's own is. The first is every plain lamp's, which
// Has no keys
export const listLampFalloffs = (
  lamps: readonly Lamp[],
): { falloffs: (readonly LampKey[] | undefined)[]; rows: number[] } => {
  const falloffs: (readonly LampKey[] | undefined)[] = [undefined];
  const keyRowMap = new Map<string, number>();
  const rows = lamps.map(({ falloff }) => {
    if (!falloff) return 0;
    const key = JSON.stringify(falloff);
    const row = keyRowMap.get(key);
    if (row) return row;
    keyRowMap.set(key, falloffs.length);
    return falloffs.push(falloff) - 1;
  });
  return { falloffs, rows };
};
