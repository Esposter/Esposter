// The kinds a product's source takes: a records product is published by its own command, and a files product
// From a folder
export const HostedAssetSourceKind = { Files: "files", Records: "records" } as const;
export type HostedAssetSourceKind = (typeof HostedAssetSourceKind)[keyof typeof HostedAssetSourceKind];
