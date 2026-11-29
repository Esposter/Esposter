import type { LoraKeyRole } from "#src/models/LoraKeyRole";

import { LoraKeySuffixRoleMap } from "#src/lora/LoraKeySuffixRoleMap";

// A key split into the base it names and the role of the tensor it holds, or undefined for a key no layer names
export const getLoraKey = (key: string): { base: string; role: LoraKeyRole } | undefined => {
  const match = Object.entries(LoraKeySuffixRoleMap).find(([suffix]) => key.endsWith(suffix));
  if (!match) return undefined;
  const [suffix, role] = match;
  return { base: key.slice(0, -suffix.length), role };
};
