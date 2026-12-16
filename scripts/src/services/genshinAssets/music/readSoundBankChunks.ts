import type { SoundBankChunk } from "#src/models/genshinAssets/music/SoundBankChunk";

// A chunk's tag and its size lead its body
const CHUNK_HEADER_LENGTH = 8;
// A sound bank's chunks in the order it holds them, each by its tag, where its body starts and how long the body is
export const readSoundBankChunks = (bank: Buffer): SoundBankChunk[] => {
  const chunks: SoundBankChunk[] = [];
  for (let position = 0; position + CHUNK_HEADER_LENGTH <= bank.length;) {
    const size = bank.readUInt32LE(position + 4);
    const body = position + CHUNK_HEADER_LENGTH;
    chunks.push({ body, size, tag: bank.toString("latin1", position, position + 4) });
    position = body + size;
  }
  return chunks;
};
