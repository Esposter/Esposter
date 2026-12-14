import type { AuthedContext } from "#server/models/auth/AuthedContext";
import type { Context } from "#server/trpc/context";
import type { ResourceInResource } from "@esposter/db-schema";

import { publishBlobDeletion } from "#server/services/queue/publishBlobDeletion";
import { getSnapshotVersionDeletes } from "#server/services/resource/snapshot/getSnapshotVersionDeletes";
import { releaseResourceAssets } from "#server/services/resource/snapshot/releaseResourceAssets";
import { writeSnapshotVersion } from "#server/services/resource/snapshot/writeSnapshotVersion";
import { setupMockStorageBucket } from "#server/services/storage/setupMockStorageBucket.test";
import { createMockContext } from "#server/trpc/createMockContext.test";
import { getMockSession } from "#server/trpc/getMockSession.test";
import { ASSET_DECISION_CLOCK_MARGIN_MS, ASSET_GRACE_MS } from "#shared/services/resource/constants";
import { getResourceAssetUrl } from "#shared/services/resource/getResourceAssetUrl";
import { deleteDirectory } from "@esposter/db";
import { QueueJobMessagesMap } from "@esposter/db-mock";
import {
  getResourceFileBlobName,
  QueueJob,
  resourcesInResource,
  ResourceType,
  resourceVersionAssetsInResource,
  resourceVersionsInResource,
  resourceWorkingAssetsInResource,
  SnapshotChannel,
  SnapshotReason,
  StorageBucket,
  storageLedgerInStorage,
  usersInAuth,
} from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";
import { and, eq } from "drizzle-orm";
import { afterEach, assert, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";

// Spied on while still delivering to the queue, so a test can read the delay a deletion was published with
vi.mock(import("#server/services/queue/publishBlobDeletion"), async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, publishBlobDeletion: vi.fn<typeof actual.publishBlobDeletion>(actual.publishBlobDeletion) };
});

const getFileIdContent = (...fileIds: string[]) => JSON.stringify({ elements: fileIds.map((fileId) => ({ fileId })) });

// R2 stamps an upload with its own clock, not the one a test fakes, so the grace window is passed by moving the
// Clock on from the real time the asset was uploaded at
const setGraceElapsed = () => {
  vi.setSystemTime(Temporal.Now.instant().add({ milliseconds: ASSET_GRACE_MS }));
};

describe(releaseResourceAssets, () => {
  let mockContext: Context;
  let ctx: AuthedContext;
  let resource: ResourceInResource;
  const { getMockBucket } = setupMockStorageBucket(StorageBucket.ResourceAssets);
  const assetHash = "a".repeat(64);
  const otherAssetHash = "b".repeat(64);
  const assetBytes = new Uint8Array(1);
  const getAssetUrl = (hash: string) => getResourceAssetUrl(getResourceFileBlobName(resource.id, hash));
  const getAssetContent = (...hashes: string[]) =>
    JSON.stringify({ sections: hashes.map((hash) => ({ image: getAssetUrl(hash), type: "image" })) });
  const writeVersion = (version: number, serializedContent: string) =>
    writeSnapshotVersion(
      mockContext.db,
      resource,
      { snapshotChannel: SnapshotChannel.Revisions, snapshotReason: SnapshotReason.BeforeImport, version },
      serializedContent,
    );
  // Uploaded at the moment the clock reads, which is what a re-upload stamps onto the object
  const uploadAsset = async (hash: string) => {
    await getMockBucket().put(getResourceFileBlobName(resource.id, hash), assetBytes);
  };
  const deleteVersion = async (version: number) => {
    const [referenceRows, deletedVersions] = await mockContext.db.batch(
      getSnapshotVersionDeletes(
        mockContext.db,
        and(
          eq(resourceVersionsInResource.resourceId, resource.id),
          eq(resourceVersionsInResource.snapshotChannel, SnapshotChannel.Revisions),
          eq(resourceVersionsInResource.version, version),
        ),
      ),
    );
    return { assetHashes: referenceRows.map((referenceRow) => referenceRow.assetHash), deletedVersions };
  };
  const readAssetHashes = () =>
    mockContext.db
      .select({ assetHash: resourceVersionAssetsInResource.assetHash })
      .from(resourceVersionAssetsInResource)
      .where(eq(resourceVersionAssetsInResource.resourceId, resource.id));

  beforeAll(async () => {
    mockContext = await createMockContext();
    ctx = { ...mockContext, ...getMockSession() };
  });

  beforeEach(async () => {
    resource = takeOne(
      await mockContext.db
        .insert(resourcesInResource)
        .values({ name: "name", resourceType: ResourceType.Webpage, userId: ctx.user.id })
        .returning(),
    );
  });

  afterEach(async () => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    await deleteDirectory(getMockBucket());
    QueueJobMessagesMap.clear();
    await mockContext.db.delete(resourcesInResource);
    await mockContext.db.delete(storageLedgerInStorage);
    await mockContext.db.update(usersInAuth).set({ storageBytesUsed: 0 });
  });

  test("an asset embedded in a stored version is kept while the version lives", async () => {
    expect.hasAssertions();

    await uploadAsset(assetHash);
    await writeVersion(1, getAssetContent(assetHash));
    setGraceElapsed();

    await releaseResourceAssets(mockContext.db, resource.id, [assetHash]);

    expect(QueueJobMessagesMap.size).toBe(0);
    await expect(readAssetHashes()).resolves.toStrictEqual([{ assetHash }]);
  });

  test("collecting one version keeps an asset another version uses", async () => {
    expect.hasAssertions();

    await uploadAsset(assetHash);
    await writeVersion(1, getAssetContent(assetHash));
    await writeVersion(2, getAssetContent(assetHash));
    const { assetHashes } = await deleteVersion(1);
    setGraceElapsed();

    await releaseResourceAssets(mockContext.db, resource.id, assetHashes);

    expect(QueueJobMessagesMap.size).toBe(0);
  });

  // A whiteboard image stores the hash of its file as a bare id, which a scan of urls never sees
  test("an asset an element names by its bare file id is kept while the version lives", async () => {
    expect.hasAssertions();

    await uploadAsset(assetHash);
    await writeVersion(1, getFileIdContent(assetHash));
    setGraceElapsed();

    await releaseResourceAssets(mockContext.db, resource.id, [assetHash]);

    expect(QueueJobMessagesMap.size).toBe(0);
  });

  test("an asset only an older retained version names is kept", async () => {
    expect.hasAssertions();

    await uploadAsset(assetHash);
    await writeVersion(1, getFileIdContent(assetHash));
    await writeVersion(2, getFileIdContent());
    setGraceElapsed();

    await releaseResourceAssets(mockContext.db, resource.id, [assetHash]);

    expect(QueueJobMessagesMap.size).toBe(0);
  });

  test("an asset no retained version names is deleted", async () => {
    expect.hasAssertions();

    await uploadAsset(assetHash);
    await writeVersion(1, getFileIdContent(otherAssetHash));
    setGraceElapsed();

    await releaseResourceAssets(mockContext.db, resource.id, [assetHash]);

    const blobDeletions = QueueJobMessagesMap.get(QueueJob.ProcessBlobDeletion);
    assert.exists(blobDeletions);

    expect(takeOne(blobDeletions)).toStrictEqual({
      blobNames: [getResourceFileBlobName(resource.id, assetHash)],
      decidedAt: new Date(Date.now() - ASSET_DECISION_CLOCK_MARGIN_MS),
      storageBucket: StorageBucket.ResourceAssets,
    });
  });

  test("an asset the working copy names is kept", async () => {
    expect.hasAssertions();

    await uploadAsset(assetHash);
    await mockContext.db.insert(resourceWorkingAssetsInResource).values({ assetHash, resourceId: resource.id });
    setGraceElapsed();

    await releaseResourceAssets(mockContext.db, resource.id, [assetHash]);

    expect(QueueJobMessagesMap.size).toBe(0);
  });

  // The deletion is published to the handler that deletes the blob and releases its ledger entry, which is where the
  // Owner's storage usage falls
  test("collecting the last reference deletes the asset and credits the owner", async () => {
    expect.hasAssertions();

    await uploadAsset(assetHash);
    await writeVersion(1, getAssetContent(assetHash));
    const { assetHashes } = await deleteVersion(1);
    setGraceElapsed();

    await releaseResourceAssets(mockContext.db, resource.id, assetHashes);

    const blobDeletions = QueueJobMessagesMap.get(QueueJob.ProcessBlobDeletion);
    assert.exists(blobDeletions);

    expect(takeOne(blobDeletions)).toStrictEqual({
      blobNames: [getResourceFileBlobName(resource.id, assetHash)],
      decidedAt: new Date(Date.now() - ASSET_DECISION_CLOCK_MARGIN_MS),
      storageBucket: StorageBucket.ResourceAssets,
    });
  });

  // An upload that dedupes onto an object touches it, and the save that names it can land a moment later, so the
  // Deletion is held until the window has passed rather than dropped for good
  test("an unreferenced asset inside its grace window is deleted once the window has passed", async () => {
    expect.hasAssertions();

    await uploadAsset(assetHash);
    const upload = await getMockBucket().head(getResourceFileBlobName(resource.id, assetHash));
    assert.exists(upload);

    await releaseResourceAssets(mockContext.db, resource.id, [assetHash]);

    expect(publishBlobDeletion).toHaveBeenCalledWith(
      StorageBucket.ResourceAssets,
      [getResourceFileBlobName(resource.id, assetHash)],
      upload.uploaded,
      Temporal.Duration.from({ milliseconds: ASSET_GRACE_MS }).total("seconds"),
    );
    expect(takeOne(QueueJobMessagesMap.get(QueueJob.ProcessBlobDeletion) ?? [])).toStrictEqual({
      blobNames: [getResourceFileBlobName(resource.id, assetHash)],
      decidedAt: upload.uploaded,
      storageBucket: StorageBucket.ResourceAssets,
    });
  });
});
