import type { R2Bucket } from "@cloudflare/workers-types";

import { MOCK_WORKER_MANIFEST } from "#src/services/constants";
import { createR2Bindings } from "#src/services/createR2Bindings";
import { Miniflare } from "miniflare";

// In-memory R2 buckets, one per name, the bindings a Worker gets, all served by one Miniflare instance under each
// Bucket's Own name. The instance is handed back beside the buckets so the test that made them can dispose it
export const createMockBuckets = async <BucketName extends string>(
  bucketNames: BucketName[],
): Promise<{ buckets: Map<BucketName, R2Bucket>; dispose: () => Promise<void> }> => {
  const miniflare = new Miniflare({
    workers: [
      {
        config: {
          compatibilityDate: "2026-01-01",
          env: createR2Bindings(bucketNames),
          manifest: { ...MOCK_WORKER_MANIFEST, modulesRoot: "/" },
          name: "mock-buckets",
        },
      },
    ],
  });
  const buckets = new Map(
    await Promise.all(
      bucketNames.map(
        async (bucketName) =>
          [
            bucketName,
            // Miniflare types its bucket over undici's `Headers`, which `R2Bucket`'s iterators do not satisfy.
            // oxlint-disable typescript/no-unsafe-type-assertion -- limit: the binding is the same object at run time
            /* oxlint-disable-next-line selector-ban/no-restricted-syntax -- limit: the binding is the same object at
               run time */
            (await miniflare.getR2Bucket(bucketName)) as unknown as R2Bucket,
            // oxlint-enable typescript/no-unsafe-type-assertion
          ] as const,
      ),
    ),
  );
  return { buckets, dispose: () => miniflare.dispose() };
};
