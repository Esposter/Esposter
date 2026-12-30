type PackedArray = Float32Array | Uint8Array | Uint16Array | Uint32Array;
// The bytes each array starts at a multiple of, the widest element's
const ALIGNMENT = 4;

const checkIsPacked = (value: unknown): value is PackedArray =>
  value instanceof Float32Array ||
  value instanceof Uint8Array ||
  value instanceof Uint16Array ||
  value instanceof Uint32Array;
const getPackedByteLength = ({ byteLength }: PackedArray): number => Math.ceil(byteLength / ALIGNMENT) * ALIGNMENT;
const createPackedArray = (buffer: ArrayBuffer, byteOffset: number, array: PackedArray): PackedArray => {
  if (array instanceof Float32Array) return new Float32Array(buffer, byteOffset, array.length);
  if (array instanceof Uint8Array) return new Uint8Array(buffer, byteOffset, array.length);
  if (array instanceof Uint16Array) return new Uint16Array(buffer, byteOffset, array.length);
  return new Uint32Array(buffer, byteOffset, array.length);
};
// Each array a value holds, however deep, with the object holding it and its key there
const listHeldArrays = (holder: object): { array: PackedArray; holder: object; key: string }[] => {
  const entries: [string, unknown][] = Object.entries(holder);
  return entries.flatMap(([key, value]) => {
    if (checkIsPacked(value)) return [{ array: value, holder, key }];
    return typeof value === "object" && value ? listHeldArrays(value) : [];
  });
};
// Moves a value's arrays, however deep, end to end into one buffer, and returns it. A worker hands that one over, where
// A buffer for each of a city's thousands of arrays would hold the page up as it took them in
export const packArrays = (value: object): ArrayBuffer => {
  const heldArrays = listHeldArrays(value);
  const buffer = new ArrayBuffer(
    heldArrays.reduce((byteLength, { array }) => byteLength + getPackedByteLength(array), 0),
  );
  let byteOffset = 0;
  for (const { array, holder, key } of heldArrays) {
    const packedArray = createPackedArray(buffer, byteOffset, array);
    packedArray.set(array);
    Object.assign(holder, { [key]: packedArray });
    byteOffset += getPackedByteLength(array);
  }
  return buffer;
};
