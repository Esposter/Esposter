import type { MatrixIndex } from "#src/models/genshinAssets/shared/MatrixIndex";

// A mesh as AnimeStudio exports it as JSON, as far as it is read: each vertex's bones and their weights, in the order
// The OBJ beside it holds its vertices, each bone's bind pose (a matrix whose fields are named by column, then row) and
// The CRC32 of each bone's path, which a clip's bindings name it by; and its vertices' colours, positions, normals and
// First three sets of texture coordinates flattened, in the game's own axes. A set of coordinates or the colours a mesh
// Lacks are null
export interface ExportedMesh {
  m_BindPose: Record<`M${MatrixIndex}${MatrixIndex}`, number>[];
  m_BoneNameHashes: number[];
  m_Colors: null | number[];
  m_Normals: number[];
  m_Skin: { boneIndex: number[]; weight: number[] }[];
  m_UV0: null | number[];
  m_UV1: null | number[];
  m_UV2: null | number[];
  m_Vertices: number[];
}
