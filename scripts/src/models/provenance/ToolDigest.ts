// A pinned tool a command ran, named and identified by the SHA-256 of its binary
export interface ToolDigest {
  name: string;
  sha256: string;
}
