import type { DatabaseObjectStore } from "#src/internal/models/indexedDb/DatabaseObjectStore";
import type { DatabaseStoreName } from "#src/internal/models/indexedDb/DatabaseStoreName";
import type { DatabaseSchema } from "#src/models/indexedDb/DatabaseSchema";

import { wrapObjectStore } from "#src/internal/services/indexedDb/wrapObjectStore";

export const getTransactionObjectStore =
  <TSchema extends DatabaseSchema, TMode extends IDBTransactionMode>(transaction: IDBTransaction) =>
  <TStoreName extends DatabaseStoreName<TSchema>>(name: TStoreName): DatabaseObjectStore<TSchema, TStoreName, TMode> =>
    wrapObjectStore<TSchema, TStoreName, TMode>(transaction.objectStore(name));
