// A pinned tool a command ran, by its name and the path of its binary. The stamp keeps the binary's SHA-256 and never
// Its path
export interface ProvenanceTool {
  name: string;
  path: string;
}
