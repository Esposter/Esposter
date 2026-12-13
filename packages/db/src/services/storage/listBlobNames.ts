import type { ListBlobNamesOptions } from "#src/models/storage/ListBlobNamesOptions";
import type { UndeletableR2Bucket } from "#src/models/storage/UndeletableR2Bucket";

import { listBlobItems } from "#src/services/storage/listBlobItems";

export const listBlobNames = async (
  bucket: UndeletableR2Bucket,
  prefix: string,
  { createdBefore, pageSize }: ListBlobNamesOptions = {},
): Promise<string[]> =>
  (await listBlobItems(bucket, prefix, pageSize))
    .filter(({ uploaded }) => !createdBefore || uploaded < createdBefore)
    .map(({ name }) => name);
