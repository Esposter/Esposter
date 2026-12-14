import type { Database } from "@esposter/db-schema";

import { createUser } from "#src/services/message/createUser.test";
import { cloneFiles } from "#src/services/storage/cloneFiles";
import { getFileBlobNames } from "#src/services/storage/getFileBlobNames";
import { createMockDb } from "@esposter/db-mock";
import { setupMockBucket } from "@esposter/db-mock/vitest";
import { FileEntity, StorageBucket, storageLedgerInStorage, usersInAuth } from "@esposter/db-schema";
import { noop } from "@esposter/shared";
import { v7 } from "uuid";
import { afterAll, afterEach, beforeAll, describe, expect, test, vi } from "vitest";

describe(cloneFiles, () => {
  let db: Database;
  const { getBucket } = setupMockBucket(StorageBucket.MessageAssets);
  const userId = v7();
  const filename = "a";

  beforeAll(async () => {
    db = (await createMockDb()).db;
    await db.insert(usersInAuth).values(createUser(userId, new Date(0), "name"));
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await db.delete(storageLedgerInStorage);
    await db.update(usersInAuth).set({ storageBytesUsed: 0 });
  });

  afterAll(async () => {
    await db.delete(usersInAuth);
  });

  test("copies the original and its sibling thumbnail, and reports the thumbnail as written", async () => {
    expect.hasAssertions();

    const bucket = getBucket();
    const sourcePrefix = v7();
    const destinationPrefix = v7();
    const id = v7();
    const { blobName, thumbnailBlobName } = getFileBlobNames(sourcePrefix, id, filename);
    await bucket.put(blobName, "a");
    await bucket.put(thumbnailBlobName, "b");

    const [clonedFile] = await cloneFiles(
      db,
      userId,
      StorageBucket.MessageAssets,
      bucket,
      [new FileEntity({ filename, hasThumbnail: true, id })],
      sourcePrefix,
      destinationPrefix,
    );
    const clonedBlobNames = getFileBlobNames(destinationPrefix, clonedFile?.id ?? "", filename);

    expect(clonedFile?.hasThumbnail).toBe(true);
    await expect((await bucket.get(clonedBlobNames.blobName))?.text()).resolves.toBe("a");
    await expect((await bucket.get(clonedBlobNames.thumbnailBlobName))?.text()).resolves.toBe("b");
  });

  // A clone is all-or-nothing to its caller, so what landed before the failure is deleted and its charge given back
  test("clears what it wrote and releases its charges when a copy fails", async () => {
    expect.hasAssertions();

    const bucket = getBucket();
    const sourcePrefix = v7();
    const destinationPrefix = v7();
    const id = v7();
    // The original is there and the thumbnail the entity claims is not
    await bucket.put(getFileBlobNames(sourcePrefix, id, filename).blobName, "a");

    await expect(
      cloneFiles(
        db,
        userId,
        StorageBucket.MessageAssets,
        bucket,
        [new FileEntity({ filename, hasThumbnail: true, id })],
        sourcePrefix,
        destinationPrefix,
      ),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: ${getFileBlobNames(sourcePrefix, id, filename).thumbnailBlobName}, is not in the bucket to copy]`,
    );

    const { objects } = await bucket.list({ prefix: destinationPrefix });

    expect(objects).toStrictEqual([]);
    await expect(db.query.storageLedgerInStorage.findMany()).resolves.toStrictEqual([]);
  });

  // The caller is failing for the clone's own reason, which a cleanup that also fails must not replace
  test("reports the copy's failure when its cleanup fails as well", async () => {
    expect.hasAssertions();

    vi.spyOn(console, "error").mockImplementation(noop);
    const bucket = getBucket();
    const sourcePrefix = v7();
    const id = v7();
    await bucket.put(getFileBlobNames(sourcePrefix, id, filename).blobName, "a");
    // Every call reaches the bucket but the delete, which the cleanup needs
    const failingDeleteBucket = new Proxy(bucket, {
      get: (target, property) => {
        if (property === "delete") return () => Promise.reject(new Error(" "));
        const value: unknown = Reflect.get(target, property);
        return typeof value === "function" ? value.bind(target) : value;
      },
    });

    await expect(
      cloneFiles(
        db,
        userId,
        StorageBucket.MessageAssets,
        failingDeleteBucket,
        [new FileEntity({ filename, hasThumbnail: true, id })],
        sourcePrefix,
        v7(),
      ),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: ${getFileBlobNames(sourcePrefix, id, filename).thumbnailBlobName}, is not in the bucket to copy]`,
    );
  });
});
