// The chunks one cell of a stream sets aside for a scene tag, the game's name for a state of its world: by their
// Hashes, those that stand while the tag holds and those that stand while it does not
export interface SceneTagChunks {
  heldHashes: bigint[];
  tagId: number;
  unheldHashes: bigint[];
}
