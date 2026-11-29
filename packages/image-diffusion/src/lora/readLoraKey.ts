import type { LoraKeyRole } from "#src/models/LoraKeyRole";

import { LoraKeySuffixes } from "#src/lora/LoraKeySuffixes";

// A key split into the base it names and the role of the tensor it holds, or undefined for a key no layer names
export const readLoraKey = (key: string): { base: string; role: LoraKeyRole } | undefined => {
  const match = Object.entries(LoraKeySuffixes).find(([suffix]) => key.endsWith(suffix));
  if (!match) return undefined;
  const [suffix, role] = match;
  return { base: key.slice(0, -suffix.length), role };
};
