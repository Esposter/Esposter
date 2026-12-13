import type { ListedBlobItem } from "#src/models/storage/ListedBlobItem";
import type { UndeletableR2Bucket } from "#src/models/storage/UndeletableR2Bucket";

import { listR2Objects } from "#src/services/storage/listR2Objects";

// Every object under a prefix, by its name and when it was uploaded. A page size is R2's listing limit, which
// Production leaves to R2's default
export const listBlobItems = async (
  bucket: UndeletableR2Bucket,
  prefix: string,
  pageSize?: number,
): Promise<ListedBlobItem[]> =>
  (await listR2Objects(bucket, prefix, undefined, pageSize)).map(({ key, uploaded }) => ({ name: key, uploaded }));
