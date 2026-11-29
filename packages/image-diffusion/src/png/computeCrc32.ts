import { PNG_CRC_POLYNOMIAL } from "#src/constants";

// The CRC-32 a PNG chunk ends with, computed over the chunk's type and its data
export const computeCrc32 = (bytes: Uint8Array): number => {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = crc & 1 ? (crc >>> 1) ^ PNG_CRC_POLYNOMIAL : crc >>> 1;
  }
  return (crc ^ 0xffffffff) >>> 0;
};
