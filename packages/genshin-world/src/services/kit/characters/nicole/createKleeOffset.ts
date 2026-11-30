// The kleeOffset is gcsim's: the melee offset pulled back a metre and a half along its own direction, then half a metre
// Across it
export const createKleeOffset = ({ x, z }: { x: number; z: number }): { x: number; z: number } => {
  const length = Math.hypot(x, z);
  const normX = x / length;
  const normZ = z / length;
  // The Perp in gcsim turns a point to (-Y, X), so the half metre runs along (-normZ, normX)
  return { x: x - normX * 1.5 - normZ * 0.5, z: z - normZ * 1.5 + normX * 0.5 };
};
