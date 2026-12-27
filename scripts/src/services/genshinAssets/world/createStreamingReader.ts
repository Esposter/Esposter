import type { Vector } from "#src/models/shared/Vector";

const VARINT_CONTINUATION_BIT = 0x80;
const VARINT_VALUE_BITS = 0x7f;
const VARINT_BITS_PER_BYTE = 7n;
const FLOAT_BYTES = 4;
// A vector's components each present where their bit of its own leading byte is set, x first
const VECTOR_AXES = [1, 2, 4] as const;
const VECTOR_MASK_LIMIT = 8;
// Reads a StreamGen chunk's fields in turn from its start. Every number is a varint of seven-bit groups low first,
// Every float four little-endian bytes, and every vector a byte of which components follow, an absent one taking the
// Value given. A number past the chunk's end reads as what it holds before it, and a vector past it as none
export const createStreamingReader = (bytes: Buffer) => {
  let cursor = 0;
  const readVarint = (): bigint => {
    let value = 0n;
    for (let shift = 0n; cursor < bytes.length; shift += VARINT_BITS_PER_BYTE) {
      const byte = bytes[cursor++] ?? 0;
      value |= BigInt(byte & VARINT_VALUE_BITS) << shift;
      if (!(byte & VARINT_CONTINUATION_BIT)) break;
    }
    return value;
  };
  const readByte = (): number => bytes[cursor++] ?? 0;
  const readFloat = (): number => {
    if (cursor + FLOAT_BYTES > bytes.length) return Number.NaN;
    const value = bytes.readFloatLE(cursor);
    cursor += FLOAT_BYTES;
    return value;
  };
  return {
    checkIsAtEnd: (): boolean => cursor >= bytes.length,
    getOffset: (): number => cursor,
    readByte,
    readFloat,
    // A count, then that many of what is read
    readList: <TItem>(readItem: () => TItem): TItem[] => {
      const items: TItem[] = [];
      const count = Number(readVarint());
      while (items.length < count && cursor < bytes.length) items.push(readItem());
      return items;
    },
    readNumber: (): number => Number(readVarint()),
    readVarint,
    readVector: (absent: number): undefined | Vector => {
      const mask = cursor < bytes.length ? readByte() : VECTOR_MASK_LIMIT;
      if (mask >= VECTOR_MASK_LIMIT) return undefined;
      const [x = absent, y = absent, z = absent] = VECTOR_AXES.map((axis) => (mask & axis ? readFloat() : absent));
      if ([x, y, z].some((component) => Number.isNaN(component))) return undefined;
      return [x, y, z];
    },
  };
};
