// One file of a product's source folder, read as the object it publishes: its key under the folder, its decoded length,
// The sha256 its bytes hash to, which names the object, and a reader of those bytes, which a publish calls when it
// Stores them
export interface HostedAssetSourceFile {
  byteLength: number;
  extension: string;
  key: string;
  read: () => Promise<Buffer>;
  sha256: string;
}
