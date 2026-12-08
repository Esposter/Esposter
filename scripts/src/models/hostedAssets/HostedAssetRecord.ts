import type { HostedAssetName } from "hosted-assets";

// One object before it is stored: its name, which is the sha256 of its decoded bytes under the scope it is stored
// Under, and its decoded length. Its bytes are read when it is stored and are not held by the plan, so a plan holds its
// Product's names, not its bytes, however large the product is. An index is a record too, with `isIndex` set, so a
// Publish stores its entries before it
export interface HostedAssetRecord extends HostedAssetName {
  byteLength: number;
  isIndex: boolean;
  read: () => Promise<Buffer>;
}
