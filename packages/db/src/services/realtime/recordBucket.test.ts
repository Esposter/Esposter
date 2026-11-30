import type { RecordedBlobs } from "#src/models/realtime/RecordedBlobs";

import { recordBucket } from "#src/services/realtime/recordBucket";
import { setupMockBucket } from "@esposter/db-mock/vitest";
import {
  BLOB_KEY_MAX_LENGTH,
  getBlobTopic,
  getStorageBucketBindingName,
  StorageBucket,
  topicSchema,
} from "@esposter/db-schema";
import { beforeEach, describe, expect, test } from "vitest";

describe(recordBucket, () => {
  const bucketName = getStorageBucketBindingName(StorageBucket.UserAssets);
  const { getBucket } = setupMockBucket(bucketName);
  let blobs: RecordedBlobs;
  let bucket: ReturnType<typeof recordBucket>;

  beforeEach(() => {
    blobs = { reads: [], writes: [] };
    bucket = recordBucket(getBucket(), bucketName, () => blobs);
  });

  // A read names the key it reads, and a listing names the directory its prefix lies in, so a write beneath the prefix
  // Wakes it
  test("a get and a head record the key they read, and a list records the directory its prefix lies in", async () => {
    expect.hasAssertions();

    await bucket.get("user/a/one");
    await bucket.head("user/a/one");
    await bucket.list({ prefix: "user/a/o" });

    expect(blobs.reads).toStrictEqual([
      getBlobTopic(bucketName, "user/a/one"),
      getBlobTopic(bucketName, "user/a/one"),
      getBlobTopic(bucketName, "user/a/"),
    ]);
  });

  // A write publishes its key, every directory above it and the bucket's root, so a listing of any of them is woken,
  // And a delete publishes the same
  test("a put publishes its key, each directory above it and the bucket's root, and a delete the same", async () => {
    expect.hasAssertions();

    const published = [
      getBlobTopic(bucketName, "user/a/one"),
      getBlobTopic(bucketName, "user/a/"),
      getBlobTopic(bucketName, "user/"),
      getBlobTopic(bucketName, ""),
    ];

    await bucket.put("user/a/one", "x");
    await bucket.delete("user/a/one");

    expect(blobs.writes).toStrictEqual([...published, ...published]);
  });

  // The bucket's root is the topic with an empty key, so every name a write publishes must be one the topic schema
  // Accepts. A name it rejects fails only its own object's publish, and the rest of the write still publishes. A blob's
  // Key is named whole in its topic up to R2's key limit, so the longest key still publishes one the schema accepts
  test.each([
    ["a short", "user/a/one"],
    ["the longest", `user/${"a".repeat(BLOB_KEY_MAX_LENGTH - "user/".length)}`],
  ])(
    "a write of a %s key publishes only topics the topic schema accepts, the bucket's root included",
    async (_keyName, key) => {
      expect.hasAssertions();

      await bucket.put(key, "x");

      expect(blobs.writes.filter((topic) => !topicSchema.safeParse(topic).success)).toStrictEqual([]);
    },
  );

  // A multipart upload writes its object when it completes, so the completion publishes the key the way a put does
  test("a multipart upload publishes its key, each directory above it and the bucket's root when it completes", async () => {
    expect.hasAssertions();

    const key = "user/a/archive";

    const upload = await bucket.createMultipartUpload(key);
    const part = await upload.uploadPart(1, new Uint8Array([1, 2, 3]));
    await upload.complete([part]);

    expect(blobs.writes).toStrictEqual([
      getBlobTopic(bucketName, key),
      getBlobTopic(bucketName, "user/a/"),
      getBlobTopic(bucketName, "user/"),
      getBlobTopic(bucketName, ""),
    ]);
  });
});
