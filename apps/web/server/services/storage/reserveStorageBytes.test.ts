import type { Context } from "#server/trpc/context";

import { reserveStorageBytes } from "#server/services/storage/reserveStorageBytes";
import { createMockContext } from "#server/trpc/createMockContext.test";
import { createMockUser } from "#server/trpc/createMockUser.test";
import { MAX_UNRECONCILED_STORAGE_LEDGER_ENTRIES } from "#shared/services/storage/constants";
import {
  QUEUE_DELIVERY_TTL_MS,
  StorageBucket,
  storageLedgerInStorage,
  StorageTier,
  StorageTierQuotaMap,
  usersInAuth,
  WRITE_PRESIGNED_URL_DURATION_MS,
} from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";
import { eq } from "drizzle-orm";
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";

describe(reserveStorageBytes, () => {
  let mockContext: Context;
  let userId: string;
  const storageBucket = StorageBucket.ResourceAssets;
  const blobName = "blobName";
  const declaredBytes = 1;
  const quotaBytes = StorageTierQuotaMap[StorageTier.Free];
  const readStorageBytesUsed = async () =>
    (
      await mockContext.db.query.usersInAuth.findFirst({
        columns: { storageBytesUsed: true },
        where: { id: { eq: userId } },
      })
    )?.storageBytesUsed;

  beforeAll(async () => {
    mockContext = await createMockContext();
    userId = (await createMockUser(mockContext.db)).id;
  });

  beforeEach(() => {
    vi.useFakeTimers({ now: 0, toFake: ["Date"] });
  });

  afterEach(async () => {
    vi.useRealTimers();
    await mockContext.db.delete(storageLedgerInStorage);
    await mockContext.db.update(usersInAuth).set({ storageBytesUsed: 0, storageTier: StorageTier.Free });
  });

  test("holds the space in the ledger without counting it against the user", async () => {
    expect.hasAssertions();

    await reserveStorageBytes(mockContext.db, userId, storageBucket, [{ blobName, declaredBytes }]);

    // Nothing is stored yet, so nothing is charged — storage reporting the blob is what moves the counter
    await expect(readStorageBytesUsed()).resolves.toBe(0);

    const storageLedgerEntries = await mockContext.db.query.storageLedgerInStorage.findMany();
    const storageLedgerEntry = takeOne(storageLedgerEntries);

    expect(storageLedgerEntries).toHaveLength(1);
    expect(storageLedgerEntry.blobName).toBe(blobName);
    expect(storageLedgerEntry.storageBucket).toBe(storageBucket);
    expect(storageLedgerEntry.countedBytes).toBe(0);
    expect(storageLedgerEntry.declaredBytes).toBe(declaredBytes);
    expect(storageLedgerEntry.reconciledAt).toBeNull();
    expect(storageLedgerEntry.userId).toBe(userId);
  });

  test("does nothing when there is nothing to reserve", async () => {
    expect.hasAssertions();

    await reserveStorageBytes(mockContext.db, userId, storageBucket, []);

    await expect(mockContext.db.query.storageLedgerInStorage.findMany()).resolves.toStrictEqual([]);
  });

  test("rejects a reservation that would cross the tier's quota", async () => {
    expect.hasAssertions();

    await mockContext.db.update(usersInAuth).set({ storageBytesUsed: quotaBytes }).where(eq(usersInAuth.id, userId));

    await expect(
      reserveStorageBytes(mockContext.db, userId, storageBucket, [{ blobName, declaredBytes }]),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[TRPCError: You have run out of storage.]`);
    // The whole transaction rolls back, so a rejected reserve leaves no hold behind either
    await expect(mockContext.db.query.storageLedgerInStorage.findMany()).resolves.toStrictEqual([]);
  });

  test("counts a hold that has not landed yet against the quota", async () => {
    expect.hasAssertions();

    await reserveStorageBytes(mockContext.db, userId, storageBucket, [{ blobName, declaredBytes: quotaBytes }]);

    // The counter is still zero, so only the outstanding hold can be what rejects this
    await expect(readStorageBytesUsed()).resolves.toBe(0);
    await expect(
      reserveStorageBytes(mockContext.db, userId, storageBucket, [{ blobName: `${blobName} `, declaredBytes }]),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[TRPCError: You have run out of storage.]`);
  });

  // The hold stops counting the instant its presigned write url dies, but the row itself stays: an object-create
  // Notification for a blob that did land can still be inside the queue's retry window, and a reconcile that finds no
  // Row charges nothing and reports nothing — the bytes would be stored and counted against no one, forever
  test("stops counting a hold whose presigned write url has expired while an object-create notification for it can still arrive", async () => {
    expect.hasAssertions();

    await mockContext.db
      .insert(storageLedgerInStorage)
      .values({ blobName, countedBytes: 0, declaredBytes: quotaBytes, expiresAt: new Date(0), storageBucket, userId });
    await reserveStorageBytes(mockContext.db, userId, storageBucket, [{ blobName: `${blobName} `, declaredBytes }]);

    const storageLedgerEntries = await mockContext.db.query.storageLedgerInStorage.findMany();

    expect(storageLedgerEntries.map(({ blobName: name }) => name).toSorted()).toStrictEqual([blobName, `${blobName} `]);
  });

  test("drops a hold once no blob created event for it can still be redelivered", async () => {
    expect.hasAssertions();

    await mockContext.db
      .insert(storageLedgerInStorage)
      .values({ blobName, countedBytes: 0, declaredBytes: quotaBytes, expiresAt: new Date(0), storageBucket, userId });
    // An upload that was never made, past the last moment storage could still be telling us otherwise — a PUT
    // The presigned url authorized at the final instant has had its whole completion allowance and its event's retries
    vi.setSystemTime(Temporal.Instant.fromEpochMilliseconds(QUEUE_DELIVERY_TTL_MS + WRITE_PRESIGNED_URL_DURATION_MS));
    await reserveStorageBytes(mockContext.db, userId, storageBucket, [{ blobName: `${blobName} `, declaredBytes }]);

    const storageLedgerEntries = await mockContext.db.query.storageLedgerInStorage.findMany();

    expect(storageLedgerEntries.map(({ blobName: name }) => name)).toStrictEqual([`${blobName} `]);
  });

  // A resource's staging blob is one fixed name, so its next save reserves over the row the last one settled
  test("takes a settled row over as a fresh hold, keeping what the counter carries for it", async () => {
    expect.hasAssertions();

    await mockContext.db
      .insert(storageLedgerInStorage)
      .values({
        blobName,
        countedBytes: declaredBytes,
        declaredBytes: 0,
        expiresAt: new Date(0),
        reconciledAt: new Date(0),
        storageBucket,
        userId,
      });
    await reserveStorageBytes(mockContext.db, userId, storageBucket, [{ blobName, declaredBytes: quotaBytes }]);

    const storageLedgerEntry = takeOne(await mockContext.db.query.storageLedgerInStorage.findMany());

    expect(storageLedgerEntry.countedBytes).toBe(declaredBytes);
    expect(storageLedgerEntry.declaredBytes).toBe(quotaBytes);
    expect(storageLedgerEntry.expiresAt.getTime()).toBe(WRITE_PRESIGNED_URL_DURATION_MS);
    expect(storageLedgerEntry.reconciledAt).toBeNull();
  });

  // The hold it replaces is not a second one, so re-reserving a name under a quota-sized hold still passes
  test("leaves the hold it takes over out of the pending sum", async () => {
    expect.hasAssertions();

    await reserveStorageBytes(mockContext.db, userId, storageBucket, [{ blobName, declaredBytes: quotaBytes }]);
    await reserveStorageBytes(mockContext.db, userId, storageBucket, [{ blobName, declaredBytes: quotaBytes }]);

    await expect(mockContext.db.query.storageLedgerInStorage.findMany()).resolves.toHaveLength(1);
  });

  // A taken-over row that expires still carries the bytes of the blob on its name, which only a release gives back
  test("keeps an expired hold that carries counted bytes", async () => {
    expect.hasAssertions();

    await mockContext.db
      .insert(storageLedgerInStorage)
      .values({ blobName, countedBytes: declaredBytes, declaredBytes, expiresAt: new Date(0), storageBucket, userId });
    vi.setSystemTime(Temporal.Instant.fromEpochMilliseconds(QUEUE_DELIVERY_TTL_MS + WRITE_PRESIGNED_URL_DURATION_MS));
    await reserveStorageBytes(mockContext.db, userId, storageBucket, [{ blobName: `${blobName} `, declaredBytes }]);

    const storageLedgerEntries = await mockContext.db.query.storageLedgerInStorage.findMany();

    expect(storageLedgerEntries.map(({ blobName: name }) => name).toSorted()).toStrictEqual([blobName, `${blobName} `]);
  });

  test("rejects once too many holds are outstanding", async () => {
    expect.hasAssertions();

    const outstandingReservations = Array.from(
      { length: MAX_UNRECONCILED_STORAGE_LEDGER_ENTRIES },
      (_value, index) => ({ blobName: `${blobName}${index}`, declaredBytes }),
    );
    await reserveStorageBytes(mockContext.db, userId, storageBucket, outstandingReservations);

    await expect(
      reserveStorageBytes(mockContext.db, userId, storageBucket, [{ blobName, declaredBytes }]),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `[TRPCError: Too many uploads are still in flight — wait for them to finish.]`,
    );
  });
});
