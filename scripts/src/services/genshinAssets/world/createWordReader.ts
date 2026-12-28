const WORD = 4;
// Reads a MonoBehaviour's fields in turn from the offset given, every one a word: a whole number, a float, or a list, a
// Count and that many of what is read. A word past the end is an error, as Node's own reads make it
export const createWordReader = (bytes: Buffer, offset: number) => {
  let cursor = offset;
  const readNumber = (): number => {
    const value = bytes.readUInt32LE(cursor);
    cursor += WORD;
    return value;
  };
  const readSignedNumber = (): number => {
    const value = bytes.readInt32LE(cursor);
    cursor += WORD;
    return value;
  };
  return {
    getOffset: (): number => cursor,
    readFloat: (): number => {
      const value = bytes.readFloatLE(cursor);
      cursor += WORD;
      return value;
    },
    // Counted before any is read, so a list within a list reads its own count
    readList: <TItem>(readItem: () => TItem): TItem[] => Array.from({ length: readNumber() }, () => readItem()),
    readNumber,
    readSignedNumber,
  };
};
