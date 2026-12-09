import type { DatabaseStoreName } from "#src/internal/models/indexedDb/DatabaseStoreName";
import type { DatabaseTransaction } from "#src/internal/models/indexedDb/DatabaseTransaction";
import type { DatabaseSchema } from "#src/models/indexedDb/DatabaseSchema";

import { getTransactionDone } from "#src/internal/services/indexedDb/getTransactionDone";
import { getTransactionObjectStore } from "#src/internal/services/indexedDb/getTransactionObjectStore";
import { getResultAsync } from "#src/services/error/getResultAsync";
import { getSynchronizedFunction } from "#src/util/function/getSynchronizedFunction";
import { noop } from "#src/util/function/noop";

// A caller that throws from an earlier await, on the request that failed the transaction, never reads `done`, and
// That rejection would be unhandled. So `done` is handled here, and a failure carrying the transaction's own error
// Is logged whether or not a caller reads `done`: the wrapper cannot tell a read `done` from an unread one, so a
// Caller's handled failure is logged too, which is the cost the indexed-db spec's policy accepts
export const wrapTransaction = <
  TSchema extends DatabaseSchema,
  TStoreName extends DatabaseStoreName<TSchema>,
  TMode extends IDBTransactionMode,
>(
  transaction: IDBTransaction,
): DatabaseTransaction<TSchema, TStoreName, TMode> => {
  const done = getTransactionDone(transaction);
  const logUnreadFailure = getSynchronizedFunction(() =>
    getResultAsync(() => done).match(noop, (error) => {
      if (transaction.error) console.error(error);
    }),
  );
  logUnreadFailure();

  return { done, objectStore: getTransactionObjectStore<TSchema, TMode>(transaction) };
};
