// One copy of a shader as its serialized file's raw exports: its path ID, and the paths of every shader of the file
// Holding it, itself and at most one other
export interface ShaderFileExport {
  pathId: string;
  paths: string[];
}
