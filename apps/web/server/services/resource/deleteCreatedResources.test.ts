import type { AuthedContext } from "#server/models/auth/AuthedContext";
import type { Context } from "#server/trpc/context";
import type { R2Bucket } from "@cloudflare/workers-types";

import { deleteCreatedResources } from "#server/services/resource/deleteCreatedResources";
import { mockBuckets } from "#server/services/storage/mockBuckets.test";
import { setupMockStorageBucket } from "#server/services/storage/setupMockStorageBucket.test";
import { createMockContext } from "#server/trpc/createMockContext.test";
import { getMockSession } from "#server/trpc/getMockSession.test";
import { chargeStorageLedgerEntry } from "@esposter/db";
import { QueueJobMessagesMap } from "@esposter/db-mock";
import {
  QueueJob,
  resourceActivitiesInResource,
  ResourceActivityType,
  resourcesInResource,
  ResourceType,
  StorageBucket,
  usersInAuth,
} from "@esposter/db-schema";
import { noop, takeOne } from "@esposter/shared";
import { eq } from "drizzle-orm";
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";

describe(deleteCreatedResources, () => {
  const name = "name";
  let mockContext: Context;
  let ctx: AuthedContext;
  const { getMockBucket } = setupMockStorageBucket(StorageBucket.ResourceAssets);
  const createResource = async () =>
    takeOne(
      await mockContext.db
        .insert(resourcesInResource)
        .values({ name, resourceType: ResourceType.Webpage, userId: ctx.user.id })
        .returning(),
    );
  const createActivity = async (resourceId: string) => {
    await mockContext.db
      .insert(resourceActivitiesInResource)
      .values({ resourceActivityType: ResourceActivityType.Created, resourceId });
  };
  const readActivityIds = (resourceId: string) =>
    mockContext.db
      .select({ id: resourceActivitiesInResource.id })
      .from(resourceActivitiesInResource)
      .where(eq(resourceActivitiesInResource.resourceId, resourceId));
  const readResourceRow = (resourceId: string) =>
    mockContext.db.query.resourcesInResource.findFirst({ where: { id: { eq: resourceId } } });

  beforeAll(async () => {
    mockContext = await createMockContext();
    ctx = { ...mockContext, ...getMockSession() };
  });

  beforeEach(() => {
    mockBuckets[StorageBucket.ResourceAssets] = getMockBucket();
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    // The row's delete cascades to the activity trail, so clearing the rows clears the trail too
    await mockContext.db.delete(resourcesInResource);
    QueueJobMessagesMap.clear();
  });

  // The trail opened at insert time goes with its row, so the rollback leaves no entry that no read can reach
  test("drops the created resource's activity trail with its row", async () => {
    expect.hasAssertions();

    const resource = await createResource();
    await createActivity(resource.id);
    await deleteCreatedResources(ctx, [resource.id]);

    await expect(readActivityIds(resource.id)).resolves.toStrictEqual([]);
    await expect(readResourceRow(resource.id)).resolves.toBeUndefined();
  });

  // The caller is already failing for its own reason, and a rollback that stops at its first failed step leaves
  // Behind the half-created resource it exists to remove
  test("deletes the row and queues the directory's removal when the blob cleanup fails", async () => {
    expect.hasAssertions();

    vi.spyOn(console, "error").mockImplementation(noop);
    mockBuckets[StorageBucket.ResourceAssets] = {
      list: () => {
        throw new Error(" ");
      },
    } as unknown as R2Bucket;
    const resource = await createResource();
    await createActivity(resource.id);
    await deleteCreatedResources(ctx, [resource.id]);

    await expect(readActivityIds(resource.id)).resolves.toStrictEqual([]);
    await expect(readResourceRow(resource.id)).resolves.toBeUndefined();
    expect(QueueJobMessagesMap.get(QueueJob.ProcessBlobDeletion)).toStrictEqual([
      { prefix: resource.id, storageBucket: StorageBucket.ResourceAssets },
    ]);
  });

  test("gives the rolled back resource's bytes back to its owner", async () => {
    expect.hasAssertions();

    const resource = await createResource();
    await chargeStorageLedgerEntry(
      mockContext.db,
      ctx.user.id,
      StorageBucket.ResourceAssets,
      `${resource.id}/${name}`,
      1,
    );
    await deleteCreatedResources(ctx, [resource.id]);

    await expect(
      mockContext.db.select({ storageBytesUsed: usersInAuth.storageBytesUsed }).from(usersInAuth),
    ).resolves.toStrictEqual([{ storageBytesUsed: 0 }]);
  });

  test("asks for nothing when no resource was created", async () => {
    expect.hasAssertions();

    const resource = await createResource();
    const rowBefore = await readResourceRow(resource.id);
    await deleteCreatedResources(ctx, []);

    await expect(readResourceRow(resource.id)).resolves.toStrictEqual(rowBefore);
  });
});
