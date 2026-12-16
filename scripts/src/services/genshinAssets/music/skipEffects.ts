import type { BankReader } from "#src/models/genshinAssets/music/BankReader";

// A node's effect in its slot: its index, its id, whether it is a share set and whether it is rendered
const EFFECT_LENGTH = 7;
export const skipEffects = (reader: BankReader): void => {
  const effectCount = reader.readUInt8();
  if (effectCount > 0) reader.skip(1 + effectCount * EFFECT_LENGTH);
};
