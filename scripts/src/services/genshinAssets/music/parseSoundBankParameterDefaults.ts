import { BankReader } from "#src/models/genshinAssets/music/BankReader";
import { readSoundBankChunks } from "#src/services/genshinAssets/music/readSoundBankChunks";

const GLOBAL_SETTINGS_CHUNK = "STMG";
// Each game parameter's value until the game sets it, by its id, from the global settings chunk only the initial bank
// Holds, read as bank version 134 lays it out: the voice limits, the state groups and their transitions and the switch
// Groups and their curves before the parameters, each an id, its value, then its ramp and the built-in it binds to.
// Undefined for a bank without the chunk
export const parseSoundBankParameterDefaults = (bank: Buffer): Map<number, number> | undefined => {
  const globalSettings = readSoundBankChunks(bank).find(({ tag }) => tag === GLOBAL_SETTINGS_CHUNK);
  if (!globalSettings) return undefined;
  const reader = new BankReader(bank, globalSettings.body);
  reader.skip(8);
  for (let index = reader.readUInt32(); index > 0; index--) {
    reader.skip(8);
    reader.skip(reader.readUInt32() * 12);
  }
  for (let index = reader.readUInt32(); index > 0; index--) {
    reader.skip(9);
    reader.skip(reader.readUInt32() * 12);
  }
  return new Map(
    Array.from({ length: reader.readUInt32() }, () => {
      const id = reader.readUInt32();
      const value = reader.readFloat();
      reader.skip(13);
      return [id, value];
    }),
  );
};
