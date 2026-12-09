import type { DatabaseStoreName } from "#src/internal/models/indexedDb/DatabaseStoreName";
import type { DatabaseTransaction } from "#src/internal/models/indexedDb/DatabaseTransaction";
import type { DatabaseSchema } from "#src/models/indexedDb/DatabaseSchema";

import { getTransactionDone } from "#src/internal/services/indexedDb/getTransactionDone";
import { getTransactionObjectStore } from "#src/internal/services/indexedDb/getTransactionObjectStore";

export const wrapTransaction = <
  TSchema extends DatabaseSchema,
  TStoreName extends DatabaseStoreName<TSchema>,
  TMode extends IDBTransactionMode,
>(
  transaction: IDBTransaction,
): DatabaseTransaction<TSchema, TStoreName, TMode> => ({
  done: getTransactionDone(transaction),
  objectStore: getTransactionObjectStore<TSchema, TMode>(transaction),
});
