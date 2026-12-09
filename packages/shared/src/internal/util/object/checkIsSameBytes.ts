import { toBytes } from "#src/internal/util/object/toBytes";

export const checkIsSameBytes = (
  first: ArrayBuffer | ArrayBufferView | SharedArrayBuffer,
  second: ArrayBuffer | ArrayBufferView | SharedArrayBuffer,
): boolean => {
  const firstBytes = toBytes(first);
  const secondBytes = toBytes(second);
  return firstBytes.length === secondBytes.length && firstBytes.every((byte, index) => byte === secondBytes[index]);
};
