import type { MockDatabase } from "#src/models/MockDatabase";

import { createMigratedMockDatabase } from "#src/services/createMigratedMockDatabase";
import { getMigrationsDirectory } from "#src/services/getMigrationsDirectory";
import { CloudflareDatabaseRole, usersInAuth } from "@esposter/db-schema";
import { cp, rm } from "node:fs/promises";
import { v7 } from "uuid";
import { afterAll, beforeAll, describe, expect, test, vi } from "vitest";

vi.mock(import("node:fs/promises"), async (importOriginal) => {
  const nodeFsPromises = await importOriginal();
  return { ...nodeFsPromises, cp: vi.fn<typeof nodeFsPromises.cp>(nodeFsPromises.cp) };
});

describe(createMigratedMockDatabase, () => {
  let firstDatabase: MockDatabase;
  let secondDatabase: MockDatabase;

  // Building the template is the first copy's cost, which a test's own timeout would count
  beforeAll(async () => {
    const coreMigrationsDirectory = getMigrationsDirectory(CloudflareDatabaseRole.Core);
    firstDatabase = await createMigratedMockDatabase(coreMigrationsDirectory);
    secondDatabase = await createMigratedMockDatabase(coreMigrationsDirectory);
  });

  afterAll(async () => {
    await firstDatabase.dispose();
    await secondDatabase.dispose();
  });

  // Each file's database is a copy of one migrated template, so a copy has the schema and no rows, and a write to one
  // Copy is never read from another
  test("a copy starts migrated and empty, and a write to one copy never reaches another", async () => {
    expect.hasAssertions();

    const userId = v7();
    await firstDatabase.db
      .insert(usersInAuth)
      .values({ email: `${userId}@example.com`, emailVerified: false, id: userId, name: userId });

    expect([await firstDatabase.db.$count(usersInAuth), await secondDatabase.db.$count(usersInAuth)]).toStrictEqual([
      1, 0,
    ]);
  });

  // The reaper can remove the template after a file reads it and before the file copies it. The copy then finds nothing
  // To copy, so the template is built again and the copy tried once more
  test("builds the template again when the reaper removes it between the read and the copy", async () => {
    expect.hasAssertions();

    const { cp: realCp } = await vi.importActual<typeof import("node:fs/promises")>("node:fs/promises");
    vi.mocked(cp).mockClear();
    vi.mocked(cp).mockImplementationOnce(async (source, destination, options) => {
      await rm(source, { force: true, recursive: true });
      await realCp(source, destination, options);
    });

    const rebuiltDatabase = await createMigratedMockDatabase(getMigrationsDirectory(CloudflareDatabaseRole.Core));
    const userCount = await rebuiltDatabase.db.$count(usersInAuth);
    await rebuiltDatabase.dispose();

    expect([vi.mocked(cp).mock.calls.length, userCount]).toStrictEqual([2, 0]);
  });
});
