// Past the pointer to its game object and its enabled flag, a MonoBehaviour's raw export holds the file and the path ID
// Of its script
const SCRIPT_ID_OFFSET = 20;
// The path ID of the script a MonoBehaviour is of, from its raw export, which says what its fields are
export const readMonoBehaviourScriptId = (bytes: Buffer): bigint => bytes.readBigInt64LE(SCRIPT_ID_OFFSET);
