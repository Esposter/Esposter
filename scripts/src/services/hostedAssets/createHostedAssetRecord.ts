import type { HostedAssetRecord } from "#src/models/hostedAssets/HostedAssetRecord";

import { getContentAddress } from "@esposter/shared-node/cache";
import { HOSTED_RECORD_EXTENSION } from "hosted-assets";

// A record named by the sha256 of its compact JSON, so a value that serializes the same way on every machine is named
// The same way and a change of compression level never renames it
export const createHostedAssetRecord = (scope: string, value: unknown, isIndex: boolean): HostedAssetRecord => {
  const bytes = Buffer.from(JSON.stringify(value));
  return {
    byteLength: bytes.byteLength,
    extension: HOSTED_RECORD_EXTENSION,
    isIndex,
    read: () => Promise.resolve(bytes),
    scope,
    sha256: getContentAddress(bytes),
  };
};
