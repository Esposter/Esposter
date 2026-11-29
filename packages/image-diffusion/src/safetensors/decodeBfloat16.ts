// A bfloat16 is the top half of a float32, so its sixteen bits shifted up into a float32's high half are its value
export const decodeBfloat16 = (bits: number): number => {
  const view = new DataView(new ArrayBuffer(4));
  view.setUint32(0, bits << 16);
  return view.getFloat32(0);
};
