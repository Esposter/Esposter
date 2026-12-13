import type { UndeletableR2Bucket } from "#src/models/storage/UndeletableR2Bucket";
import type { R2ListOptions, R2Object } from "@cloudflare/workers-types";

import { omitUndefined } from "@esposter/shared";

// Every object under a prefix, paged through R2's cursor, with whatever metadata the caller includes. No delimiter is
// Passed, so the listing is flat: a prefix names a directory without its trailing slash, and a delimited listing would
// Report everything below it as a prefix and no object
export const listR2Objects = async (
  bucket: UndeletableR2Bucket,
  prefix: string,
  include?: R2ListOptions["include"],
  limit?: number,
): Promise<R2Object[]> => {
  const objects: R2Object[] = [];
  let cursor: string | undefined;
  do {
    const page = await bucket.list(omitUndefined({ cursor, include, limit, prefix }));
    objects.push(...page.objects);
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  return objects;
};
