// One word reused by every decode, so a tensor of millions of values allocates nothing per value
const word = new DataView(new ArrayBuffer(4));

// A bfloat16 is the top half of a float32, so its sixteen bits shifted up into a float32's high half are its value
export const decodeBfloat16 = (bits: number): number => {
  word.setUint32(0, bits << 16);
  return word.getFloat32(0);
};
