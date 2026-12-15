import type { AuthedContext } from "#server/models/auth/AuthedContext";
import type { Context } from "#server/trpc/context";
import type { BlobDeletionQueueMessage, ResourceInResource } from "@esposter/db-schema";

import { readStorageBytesUsed } from "#server/services/resource/readStorageBytesUsed.test";
import { setupTodoListResource } from "#server/services/resource/setupTodoListResource.test";
import { getSnapshotObjectBlobName } from "#server/services/resource/snapshot/getSnapshotObjectBlobName";
import { getSnapshotSummary } from "#server/services/resource/snapshot/getSnapshotSummary";
import { readSnapshotHistory } from "#server/services/resource/snapshot/readSnapshotHistory";
import { readSnapshotVersionContent } from "#server/services/resource/snapshot/readSnapshotVersionContent";
import { takeResourceRevision } from "#server/services/resource/snapshot/takeResourceRevision";
import { getBucket } from "#server/services/storage/getBucket";
import { setupMockStorageBucket } from "#server/services/storage/setupMockStorageBucket.test";
import { SNAPSHOT_INTERVAL_MS } from "#shared/services/resource/constants";
import { SnapshotChannelDefinitionMap } from "#shared/services/resource/SnapshotChannelDefinitionMap";
import { deleteDirectory, getContentBlobName, writeJsonBlob } from "@esposter/db";
import { QueueJobMessagesMap } from "@esposter/db-mock";
import {
  QueueJob,
  resourcesInResource,
  ResourceType,
  resourceVersionsInResource,
  SnapshotChannel,
  SnapshotReason,
  StorageBucket,
  storageLedgerInStorage,
  usersInAuth,
} from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";
import { eq } from "drizzle-orm";
import { v7 } from "uuid";
import { afterEach, assert, beforeEach, describe, expect, test, vi } from "vitest";

const seedContentBlob = async (id: ResourceInResource["id"], content: string) => {
  const bucket = getBucket(StorageBucket.ResourceAssets);
  await writeJsonBlob(bucket, getContentBlobName(id), content);
};

describe(takeResourceRevision, () => {
  let mockContext: Context;
  let ctx: AuthedContext;
  let resource: ResourceInResource;
  const { getMockBucket } = setupMockStorageBucket(StorageBucket.ResourceAssets);
  const name = "name";
  const serializedContent = JSON.stringify({ items: [] });
  // Content that shares nothing with the empty list, so a version holding it promotes to a keyframe of its own
  // Rather than anchoring to the one before it
  const rewrittenItems = Array.from({ length: 20 }, (_value, index) => ({ id: v7(), name: `${name} ${index}` }));
  const rewrittenSerializedContent = JSON.stringify({ items: rewrittenItems });
  // The rewritten list plus one item, close enough to it that a version holding this anchors to the one before it
  const editedSerializedContent = JSON.stringify({ items: [...rewrittenItems, { id: v7(), name: `${name} edited` }] });
  const { maxAgeMs, maxRetained } = SnapshotChannelDefinitionMap[SnapshotChannel.Revisions];
  const readResourceVersion = (version: number) =>
    mockContext.db.query.resourceVersionsInResource.findFirst({
      where: {
        resourceId: { eq: resource.id },
        snapshotChannel: { eq: SnapshotChannel.Revisions },
        version: { eq: version },
      },
    });

  const todoList = setupTodoListResource(name);

  beforeEach(() => {
    mockContext = todoList.getMockContext();
    ctx = todoList.getAuthedContext();
    resource = todoList.getResource();
  });

  afterEach(async () => {
    vi.useRealTimers();
    await deleteDirectory(getMockBucket());
    QueueJobMessagesMap.clear();
    await mockContext.db.delete(resourcesInResource);
    await mockContext.db.delete(storageLedgerInStorage);
    await mockContext.db.update(usersInAuth).set({ storageBytesUsed: 0 });
  });

  // The reason and the type's own one-line summary are what make a row choosable, and both are columns so the
  // Listing never has to open a version to say what one is
  test("stores the working copy under the revision channel with what it was taken for", async () => {
    expect.hasAssertions();

    await seedContentBlob(resource.id, serializedContent);

    await expect(takeResourceRevision(ctx, resource, SnapshotReason.BeforeImport)).resolves.toBe(1);

    // A byte-for-byte copy: a revision is what the working copy *was*, never what today's schema makes of it
    await expect(
      readSnapshotVersionContent(mockContext.db, resource, { snapshotChannel: SnapshotChannel.Revisions, version: 1 }),
    ).resolves.toStrictEqual({ items: [] });

    const snapshotVersions = await readSnapshotHistory(mockContext.db, resource.id, SnapshotChannel.Revisions);
    const resourceVersion = await readResourceVersion(1);
    assert.exists(resourceVersion);

    // Dated by the row's own default clock, which the database keeps rather than the pinned one
    expect(takeOne(snapshotVersions)).toStrictEqual({
      channel: SnapshotChannel.Revisions,
      isCurrent: false,
      reason: SnapshotReason.BeforeImport,
      summary: getSnapshotSummary(ResourceType.TodoList, serializedContent),
      takenAt: resourceVersion.createdAt,
      version: 1,
    });
    // Charged for what the object cost to store rather than for a copy of the document
    expect(resourceVersion.storedBytes).toBe(
      (await getMockBucket().head(getSnapshotObjectBlobName(resource.id, resourceVersion.hash)))?.size,
    );
    await expect(readStorageBytesUsed(mockContext.db, ctx.user.id)).resolves.toBe(resourceVersion.storedBytes);
  });

  // The case that makes the meter honest about a save that changed nothing: the content is already held, so
  // The second version is a row pointing at the same object, with nothing written and nothing charged
  test("charges nothing for a revision whose content is already held", async () => {
    expect.hasAssertions();

    await seedContentBlob(resource.id, serializedContent);
    await takeResourceRevision(ctx, resource, SnapshotReason.BeforeImport);
    const storageBytesUsed = await readStorageBytesUsed(mockContext.db, ctx.user.id);
    await takeResourceRevision(ctx, resource, SnapshotReason.BeforeImport);

    await expect(readStorageBytesUsed(mockContext.db, ctx.user.id)).resolves.toBe(storageBytesUsed);
    await expect(readSnapshotHistory(mockContext.db, resource.id, SnapshotChannel.Revisions)).resolves.toHaveLength(2);
    expect((await readResourceVersion(2))?.storedBytes).toBe(0);
  });

  // The clock the automatic trigger throttles on, which only a revision moves
  test("moves the revision clock onto the row", async () => {
    expect.hasAssertions();

    await seedContentBlob(resource.id, serializedContent);
    await takeResourceRevision(ctx, resource, SnapshotReason.Automatic);
    const revisedResource = await mockContext.db.query.resourcesInResource.findFirst({
      where: { id: { eq: resource.id } },
    });

    expect(revisedResource?.revisionTakenAt).toStrictEqual(new Date(0));
  });

  // A revision is a count, not an edit: the update time the readers take as a resource's last edit stays where the
  // Last edit left it, so a revision taken with no change to the content does not make the resource look saved
  test("leaves the update time of its resource where the last edit left it", async () => {
    expect.hasAssertions();

    await seedContentBlob(resource.id, serializedContent);
    vi.setSystemTime(SNAPSHOT_INTERVAL_MS);
    await takeResourceRevision(ctx, resource, SnapshotReason.BeforeRestore);
    const revisedResource = await mockContext.db.query.resourcesInResource.findFirst({
      where: { id: { eq: resource.id } },
    });

    expect(revisedResource?.updatedAt).toStrictEqual(resource.updatedAt);
  });

  // Every caller reads its row before it saves, so two concurrent saves both hold a clock from before either
  // Took a revision and both pass the caller-side interval check — the throttle only holds if the row itself
  // Refuses the second claim
  test("takes one automatic revision per interval however many claims race for it", async () => {
    expect.hasAssertions();

    await seedContentBlob(resource.id, serializedContent);
    await Promise.all([
      takeResourceRevision(ctx, resource, SnapshotReason.Automatic),
      takeResourceRevision(ctx, resource, SnapshotReason.Automatic),
    ]);

    await expect(readSnapshotHistory(mockContext.db, resource.id, SnapshotChannel.Revisions)).resolves.toHaveLength(1);
  });

  // A deliberate take is the thing that makes one destructive act undoable, so it claims whatever the clock says
  test(`takes a ${SnapshotReason.BeforeRestore} revision inside an interval an automatic one already claimed`, async () => {
    expect.hasAssertions();

    await seedContentBlob(resource.id, serializedContent);
    await takeResourceRevision(ctx, resource, SnapshotReason.Automatic);

    await expect(takeResourceRevision(ctx, resource, SnapshotReason.BeforeRestore)).resolves.toBe(2);
  });

  // The count ceiling sheds the oldest rows past it, and only an object no surviving row names — as
  // Its own or as its base — goes to the deletion path that gives its bytes back
  test("evicts the oldest revision past the count ceiling and collects what nothing names", async () => {
    expect.hasAssertions();

    await seedContentBlob(resource.id, serializedContent);
    await takeResourceRevision(ctx, resource, SnapshotReason.BeforeImport);
    const evictedVersion = await readResourceVersion(1);
    assert.exists(evictedVersion);
    await seedContentBlob(resource.id, rewrittenSerializedContent);
    // The count is read off the version counter, so the counter is moved to the ceiling's edge rather than climbed
    // There one take at a time: the take at the ceiling keeps the first revision, and the one past it evicts it
    await mockContext.db
      .update(resourcesInResource)
      .set({ revisionVersion: maxRetained - 1 })
      .where(eq(resourcesInResource.id, resource.id));
    await takeResourceRevision(ctx, resource, SnapshotReason.BeforeImport);

    await expect(readResourceVersion(1)).resolves.toBeDefined();

    await takeResourceRevision(ctx, resource, SnapshotReason.BeforeImport);
    const snapshotVersions = await readSnapshotHistory(mockContext.db, resource.id, SnapshotChannel.Revisions);

    expect(snapshotVersions.map(({ version }) => version)).toStrictEqual([maxRetained, maxRetained + 1]);

    const blobDeletionEvents = QueueJobMessagesMap.get(QueueJob.ProcessBlobDeletion);
    assert.exists(blobDeletionEvents);

    expect(takeOne(blobDeletionEvents, blobDeletionEvents.length - 1) as BlobDeletionQueueMessage).toStrictEqual({
      blobNames: [getSnapshotObjectBlobName(resource.id, evictedVersion.hash)],
      storageBucket: StorageBucket.ResourceAssets,
    });
  });

  // A keyframe outlives its own row for as long as a delta decodes against it, so shedding the keyframe's row frees
  // Nothing the surviving delta still needs: the delta's base is what keeps the object out of the deletion path
  test("keeps the keyframe of an evicted row while a surviving delta names it as its base", async () => {
    expect.hasAssertions();

    await seedContentBlob(resource.id, rewrittenSerializedContent);
    await takeResourceRevision(ctx, resource, SnapshotReason.BeforeImport);
    await seedContentBlob(resource.id, editedSerializedContent);
    await takeResourceRevision(ctx, resource, SnapshotReason.BeforeImport);
    const keyframeVersion = await readResourceVersion(1);
    const deltaVersion = await readResourceVersion(2);
    assert.exists(keyframeVersion);
    assert.exists(deltaVersion);

    expect(deltaVersion.baseHash).toBe(keyframeVersion.hash);

    // Content sharing nothing with the keyframe promotes to a keyframe of its own, so the delta is the only
    // Surviving row that names the keyframe once the take past the ceiling sheds version 1
    await seedContentBlob(resource.id, serializedContent);
    await mockContext.db
      .update(resourcesInResource)
      .set({ revisionVersion: maxRetained })
      .where(eq(resourcesInResource.id, resource.id));
    await takeResourceRevision(ctx, resource, SnapshotReason.BeforeImport);

    await expect(readResourceVersion(1)).resolves.toBeUndefined();
    await expect(readResourceVersion(2)).resolves.toBeDefined();
    expect(QueueJobMessagesMap.size).toBe(0);
  });

  // Nothing sweeps, so a resource nobody edits must still lose a revision on time: every read treats one past its age
  // As gone the moment it expires, and the next take deletes its row
  test("treats a revision past its age as gone, and evicts it on the next take", async () => {
    expect.hasAssertions();

    await seedContentBlob(resource.id, serializedContent);
    await takeResourceRevision(ctx, resource, SnapshotReason.BeforeImport);
    await mockContext.db
      .update(resourceVersionsInResource)
      .set({ createdAt: new Date(-maxAgeMs) })
      .where(eq(resourceVersionsInResource.resourceId, resource.id));

    await expect(readSnapshotHistory(mockContext.db, resource.id, SnapshotChannel.Revisions)).resolves.toStrictEqual(
      [],
    );
    await expect(
      readSnapshotVersionContent(mockContext.db, resource, { snapshotChannel: SnapshotChannel.Revisions, version: 1 }),
    ).resolves.toBeUndefined();

    await takeResourceRevision(ctx, resource, SnapshotReason.BeforeImport);

    await expect(readResourceVersion(1)).resolves.toBeUndefined();
  });

  test("evicts nothing below the count ceiling", async () => {
    expect.hasAssertions();

    await seedContentBlob(resource.id, serializedContent);
    await takeResourceRevision(ctx, resource, SnapshotReason.Automatic);

    expect(QueueJobMessagesMap.size).toBe(0);
  });

  // The triggers that take one before overwriting a draft reach a resource created and never saved exactly
  // Like any other, so "there is nothing to keep" is an answer rather than a failure
  test("answers with nothing when the resource has no content yet", async () => {
    expect.hasAssertions();

    await expect(takeResourceRevision(ctx, resource, SnapshotReason.BeforeRestore)).resolves.toBeUndefined();
    await expect(
      mockContext.db.query.resourcesInResource.findFirst({
        columns: { revisionVersion: true },
        where: { id: { eq: resource.id } },
      }),
    ).resolves.toStrictEqual({ revisionVersion: 0 });
  });
});
