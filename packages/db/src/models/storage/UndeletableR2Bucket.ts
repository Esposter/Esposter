import type { R2Bucket } from "@cloudflare/workers-types";
import type { Except } from "type-fest";

// A charged bucket's handle. It cannot delete, since a delete that skips the ledger leaves the bytes held against their
// Owner for good: `deleteStorageBlobs` and `deleteStorageDirectory` are the two ways an object leaves such a bucket
export type UndeletableR2Bucket = Except<R2Bucket, "delete">;
