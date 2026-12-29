import { readObjectPointer } from "#src/services/genshinAssets/shared/readObjectPointer";

// Past the pointer to its game object and its enabled flag, a MonoBehaviour's raw export holds the pointer to its
// Script
const SCRIPT_POINTER_OFFSET = 16;
// The path ID of the script a MonoBehaviour is of, from its raw export, which says what its fields are
export const readMonoBehaviourScriptId = (bytes: Buffer): string =>
  readObjectPointer(bytes, SCRIPT_POINTER_OFFSET).pathId;
