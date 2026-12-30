import { takeOne } from "#src/services/shared/takeOne";

// Each vertex's normal over an indexed surface, the mean of its triangles' by their areas, as three's own
// `computeVertexNormals` gives, but read and written as plain numbers, which its bench times against three's.
// Each element is indexed directly, since the engine's `takeOne` costs several times the loop around it
export const computeSurfaceNormals = (positions: Float32Array, indices: Uint32Array): Float32Array => {
  const normals = new Float32Array(positions.length);
  const read = (offset: number): number => takeOne(positions, offset);
  const add = (offset: number, x: number, y: number, z: number) => {
    normals[offset] = takeOne(normals, offset) + x;
    normals[offset + 1] = takeOne(normals, offset + 1) + y;
    normals[offset + 2] = takeOne(normals, offset + 2) + z;
  };
  for (let index = 0; index < indices.length; index += 3) {
    const a = takeOne(indices, index) * 3;
    const b = takeOne(indices, index + 1) * 3;
    const c = takeOne(indices, index + 2) * 3;
    const acrossX = read(c) - read(b);
    const acrossY = read(c + 1) - read(b + 1);
    const acrossZ = read(c + 2) - read(b + 2);
    const alongX = read(a) - read(b);
    const alongY = read(a + 1) - read(b + 1);
    const alongZ = read(a + 2) - read(b + 2);
    const x = acrossY * alongZ - acrossZ * alongY;
    const y = acrossZ * alongX - acrossX * alongZ;
    const z = acrossX * alongY - acrossY * alongX;
    add(a, x, y, z);
    add(b, x, y, z);
    add(c, x, y, z);
  }
  for (let offset = 0; offset < normals.length; offset += 3) {
    const x = takeOne(normals, offset);
    const y = takeOne(normals, offset + 1);
    const z = takeOne(normals, offset + 2);
    const length = Math.hypot(x, y, z) || 1;
    normals[offset] = x / length;
    normals[offset + 1] = y / length;
    normals[offset + 2] = z / length;
  }
  return normals;
};
