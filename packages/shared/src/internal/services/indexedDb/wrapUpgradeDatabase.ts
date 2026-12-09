import type { UpgradeDatabase } from "#src/internal/models/indexedDb/UpgradeDatabase";
import type { DatabaseSchema } from "#src/models/indexedDb/DatabaseSchema";

import { wrapDatabase } from "#src/internal/services/indexedDb/wrapDatabase";
import { wrapObjectStore } from "#src/internal/services/indexedDb/wrapObjectStore";

export const wrapUpgradeDatabase = <TSchema extends DatabaseSchema = DatabaseSchema>(
  database: IDBDatabase,
): UpgradeDatabase<TSchema> => ({
  ...wrapDatabase<TSchema>(database),
  createObjectStore: (name, options) =>
    wrapObjectStore<TSchema, typeof name, "versionchange">(database.createObjectStore(name, options)),
  deleteObjectStore: (name) => {
    database.deleteObjectStore(name);
  },
  objectStoreNames: [...database.objectStoreNames],
});
