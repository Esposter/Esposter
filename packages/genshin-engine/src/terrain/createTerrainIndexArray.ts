const MAX_UINT16_VERTEX_COUNT = 2 ** 16;
// Room for this many indices over this many vertices, sixteen-bit while the vertices fit them and 32-bit past
export const createTerrainIndexArray = (indexCount: number, vertexCount: number): Uint16Array | Uint32Array =>
  vertexCount > MAX_UINT16_VERTEX_COUNT ? new Uint32Array(indexCount) : new Uint16Array(indexCount);
