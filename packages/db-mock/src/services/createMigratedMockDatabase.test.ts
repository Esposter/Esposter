import type { MockDatabase } from "#src/models/MockDatabase";

import { TEMPLATE_ROOT } from "#src/services/constants";
import { createMigratedMockDatabase } from "#src/services/createMigratedMockDatabase";
import { getMigrationsDirectory } from "#src/services/getMigrationsDirectory";
import { getTemplateDirectory } from "#src/services/getTemplateDirectory";
import { getTemplateKey } from "#src/services/getTemplateKey";
import { CloudflareDatabaseRole, usersInAuth } from "@esposter/db-schema";
import { sqliteTable, text } from "drizzle-orm/sqlite-core";
import { cp, mkdir, mkdtemp, rm, utimes, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { v7 } from "uuid";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";

vi.mock(import("node:fs/promises"), async (importOriginal) => {
  const nodeFsPromises = await importOriginal();
  return {
    ...nodeFsPromises,
    cp: vi.fn<typeof nodeFsPromises.cp>(nodeFsPromises.cp),
    utimes: vi.fn<typeof nodeFsPromises.utimes>(nodeFsPromises.utimes),
  };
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

  // A migrations folder of one migration, in the shape drizzle writes one. Its template is keyed on its own migration,
  // So it neither reads nor disturbs the core template other suites share. The template is built here, so a test's own
  // Timeout does not count the build
  beforeEach(async () => {
    fixtureMigrationsDirectory = await mkdtemp(join(tmpdir(), "db-mock-migrations-"));
    await mkdir(join(fixtureMigrationsDirectory, fixtureMigrationName), { recursive: true });
    await writeFile(
      join(fixtureMigrationsDirectory, fixtureMigrationName, "migration.sql"),
      `CREATE TABLE \`${FIXTURE_TABLE_NAME}\` (\`id\` text PRIMARY KEY NOT NULL);`,
    );
    await getTemplateDirectory(fixtureMigrationsDirectory);
  });

  // The key is read from the folder's migrations, so the template is named before the folder is removed
  afterEach(async () => {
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

  // A read renews the template before it copies it, and the reaper can remove the template just before that renewal, so
  // The renewal finds it gone. Its ENOENT is the cue to build the template again, and the copy still comes back migrated
  test("builds the template again when the renewal finds the reaper has removed it", async () => {
    expect.hasAssertions();

    const { utimes: realUtimes } = await vi.importActual<typeof import("node:fs/promises")>("node:fs/promises");
    vi.mocked(utimes).mockImplementationOnce(async (path, accessed, modified) => {
      await rm(path, { force: true, recursive: true });
      await realUtimes(path, accessed, modified);
    });

    const database = await createMigratedMockDatabase(fixtureMigrationsDirectory);
    const rowCount = await database.db.$count(fixtureTable);
    await database.dispose();

    expect(rowCount).toStrictEqual(0);
  });
});
