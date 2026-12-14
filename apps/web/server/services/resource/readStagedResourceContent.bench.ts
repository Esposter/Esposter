import { getStagingContentBlobName } from "#server/services/resource/getStagingContentBlobName";
import { readResourceContentDelta } from "#server/services/resource/readResourceContentDelta";
import { readStagedResourceContent } from "#server/services/resource/readStagedResourceContent";
import { getBucket } from "#server/services/storage/getBucket";
import { setupMockStorageBucket } from "#server/services/storage/setupMockStorageBucket.test";
import { MAX_RESOURCE_CONTENT_SIZE } from "#shared/services/resource/constants";
import { BENCH_DOCUMENT_BYTE_COUNTS } from "#shared/services/resource/constants.bench";
import { createSheetDocument } from "#shared/services/resource/createSheetDocument.test";
import { createResourceListItem } from "#shared/services/resource/list/createResourceListItem.test";
import { getContentBlobName, writeJsonBlob } from "@esposter/db";
import { StorageBucket } from "@esposter/db-schema";
import { DEFAULT_COMPRESSION_LEVEL, getWindowLog } from "@esposter/shared";
import { BENCHMARK_RUN_OPTIONS } from "@esposter/shared-node/bench";
import { createHash } from "node:crypto";
import { constants, gzipSync, zstdCompressSync } from "node:zlib";
import { v7 } from "uuid";
import { describe, test } from "vitest";

// Both commits read what the other transport already paid for elsewhere — the staged one a download of its gzip,
// The delta one a download of the stored document — so the parse every save pays anyway is the floor each is read
// Against, and the gap between them is what the transport itself costs the server
describe(readStagedResourceContent, () => {
  // The bench reads its bucket through getBucket, which the fixture's record serves, so no getter is taken here
  setupMockStorageBucket(StorageBucket.ResourceAssets);

  test.for(BENCH_DOCUMENT_BYTE_COUNTS)("%i bytes", async (byteCount, { bench }) => {
    const id = v7();
    const baseline = Buffer.from(createSheetDocument(byteCount));
    const content = createSheetDocument(byteCount, 0);
    const compressedContent = gzipSync(content);
    const delta = zstdCompressSync(content, {
      dictionary: baseline,
      params: {
        [constants.ZSTD_c_compressionLevel]: DEFAULT_COMPRESSION_LEVEL,
        [constants.ZSTD_c_windowLog]: getWindowLog(baseline.byteLength, Buffer.byteLength(content)),
      },
    }).toBase64();
    const bucket = getBucket(StorageBucket.ResourceAssets);
    await writeJsonBlob(bucket, getContentBlobName(id), baseline.toString());
    await bucket.put(getStagingContentBlobName(id), compressedContent);
    const hash = createHash("sha256").update(compressedContent).digest("hex");
    const resource = createResourceListItem({ contentHash: createHash("sha256").update(baseline).digest("hex"), id });
    await bench.compare(
      bench("JSON.parse", () => {
        /* oxlint-disable-next-line no-restricted-properties -- exception: the content blob's parse feeds a schema that
           owns date coercion, measured bare as the floor */
        JSON.parse(content);
      }),
      bench("staged", async () => {
        await readStagedResourceContent(id, hash);
      }),
      bench("delta", async () => {
        await readResourceContentDelta(resource, resource.contentHash, delta);
      }),
      { ...BENCHMARK_RUN_OPTIONS, iterations: byteCount < MAX_RESOURCE_CONTENT_SIZE / 10 ? 10 : 3 },
    );
  });
});
