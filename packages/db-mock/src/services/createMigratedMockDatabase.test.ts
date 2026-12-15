import type { MockDatabase } from "#src/models/MockDatabase";

import { TEMPLATE_ROOT } from "#src/services/constants";
import { createMigratedMockDatabase } from "#src/services/createMigratedMockDatabase";
import { getMigrationsDirectory } from "#src/services/getMigrationsDirectory";
import { getTemplateDirectory } from "#src/services/getTemplateDirectory";
import { getTemplateKey } from "#src/services/getTemplateKey";
import { CloudflareDatabaseRole, usersInAuth } from "@esposter/db-schema";
import { createTempDirectory } from "@esposter/shared-node/cache";
import { sqliteTable, text } from "drizzle-orm/sqlite-core";
import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { v7 } from "uuid";
import { afterAll, beforeAll, describe, expect, test, vi } from "vitest";

vi.mock(import("node:fs/promises"), async (importOriginal) => {
  const nodeFsPromises = await importOriginal();
  return { ...nodeFsPromises, cp: vi.fn<typeof nodeFsPromises.cp>(nodeFsPromises.cp) };
});

describe(createMigratedMockDatabase, () => {
  // The one table the minimal migration creates, named once for the SQL and for the table the count reads
  const FIXTURE_TABLE_NAME = "fixture";
  const fixtureTable = sqliteTable(FIXTURE_TABLE_NAME, { id: text().primaryKey() });
  // A migration folder is named by its timestamp, which the migrator reads in order. The epoch is the timestamp
  const fixtureMigrationName = `${Temporal.Instant.fromEpochMilliseconds(0).toString().replaceAll(/\D/gu, "")}_${FIXTURE_TABLE_NAME}`;
  let firstDatabase: MockDatabase;
  let fixtureMigrationsDirectory: string;
  let secondDatabase: MockDatabase;

  // Building the templates is the first copy's cost, which a test's own timeout would count. The fixture's migrations
  // Folder holds one migration, in the shape drizzle writes one, and its template is keyed on that migration, so it
  // Neither reads nor disturbs the core template other suites share. A test that removes it leaves it built again, so
  // No test depends on the order they run in
  beforeAll(async () => {
    const coreMigrationsDirectory = getMigrationsDirectory(CloudflareDatabaseRole.Core);
    firstDatabase = await createMigratedMockDatabase(coreMigrationsDirectory);
    secondDatabase = await createMigratedMockDatabase(coreMigrationsDirectory);
    fixtureMigrationsDirectory = await createTempDirectory("db-mock-migrations-");
    await mkdir(join(fixtureMigrationsDirectory, fixtureMigrationName), { recursive: true });
    await writeFile(
      join(fixtureMigrationsDirectory, fixtureMigrationName, "migration.sql"),
      `CREATE TABLE \`${FIXTURE_TABLE_NAME}\` (\`id\` text PRIMARY KEY NOT NULL);`,
    );
    await getTemplateDirectory(fixtureMigrationsDirectory);
  });

  // The key is read from the folder's migrations, so the template is named before the folder is removed
  afterAll(async () => {
    await firstDatabase.dispose();
    await secondDatabase.dispose();
    await rm(join(TEMPLATE_ROOT, getTemplateKey(fixtureMigrationsDirectory)), { force: true, recursive: true });
    await rm(fixtureMigrationsDirectory, { force: true, recursive: true });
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

    const rebuiltDatabase = await createMigratedMockDatabase(fixtureMigrationsDirectory);
    const rowCount = await rebuiltDatabase.db.$count(fixtureTable);
    await rebuiltDatabase.dispose();

    expect([vi.mocked(cp).mock.calls.length, rowCount]).toStrictEqual([2, 0]);
  });
});
