import type { ResourceFile } from "#shared/models/resource/ResourceFile";
import type { UndeletableR2Bucket } from "@esposter/db";
import type { ResourceInResource } from "@esposter/db-schema";

import { getResourceAssetUrl } from "#shared/services/resource/getResourceAssetUrl";
import { listR2Objects } from "@esposter/db";
import { getResourceFilesPrefix } from "@esposter/db-schema";

// The files a resource holds, read off its files directory in the resource-assets bucket. A file's type is the one its
// Latest upload declared: a signed upload's type is part of its signature, and a re-upload of held bytes rewrites the
// Stored type, so the listing needs no row beside each object
export const readResourceFiles = async (
  bucket: UndeletableR2Bucket,
  resourceId: ResourceInResource["id"],
): Promise<ResourceFile[]> =>
  (await listR2Objects(bucket, getResourceFilesPrefix(resourceId), ["httpMetadata"])).map(
    ({ httpMetadata, key, size }) => ({
      mimetype: httpMetadata?.contentType ?? "",
      size,
      url: getResourceAssetUrl(key),
    }),
  );
