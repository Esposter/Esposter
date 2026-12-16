import type { AudioPackageEntry } from "#src/models/genshinAssets/music/AudioPackageEntry";

import { readSoundBankChunks } from "#src/services/genshinAssets/music/readSoundBankChunks";

// An index entry: the sound's id, its offset into the data chunk and its size
const INDEX_ENTRY_LENGTH = 12;
// The sounds a sound bank holds in itself, each by its id, where its bytes start in the bank and how many there are:
// The bank's index chunk (`DIDX`) lists each against the data chunk (`DATA`) that follows it
export const parseSoundBankSounds = (bank: Buffer): AudioPackageEntry[] => {
  const entries: { dataOffset: number; id: number; size: number }[] = [];
  let dataStart = 0;
  for (const { body, size, tag } of readSoundBankChunks(bank)) {
    if (tag === "DIDX")
      for (let entry = body; entry + INDEX_ENTRY_LENGTH <= body + size; entry += INDEX_ENTRY_LENGTH)
        entries.push({
          dataOffset: bank.readUInt32LE(entry + 4),
          id: bank.readUInt32LE(entry),
          size: bank.readUInt32LE(entry + 8),
        });
    else if (tag === "DATA") dataStart = body;
  }
  return entries.map(({ dataOffset, id, size }) => ({ id, offset: dataStart + dataOffset, size }));
};
