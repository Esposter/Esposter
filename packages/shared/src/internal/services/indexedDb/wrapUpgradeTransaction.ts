import type { DatabaseStoreName } from "#src/internal/models/indexedDb/DatabaseStoreName";
import type { DatabaseTransaction } from "#src/internal/models/indexedDb/DatabaseTransaction";
import type { DatabaseSchema } from "#src/models/indexedDb/DatabaseSchema";

import { getTransactionDone } from "#src/internal/services/indexedDb/getTransactionDone";
import { getTransactionObjectStore } from "#src/internal/services/indexedDb/getTransactionObjectStore";
import { getResultAsync } from "#src/services/error/getResultAsync";
import { getSynchronizedFunction } from "#src/util/function/getSynchronizedFunction";
import { noop } from "#src/util/function/noop";

// An upgrade's outcome is the open request's, and a failed upgrade rejects that. So `done` is made before the upgrade
// Callback runs, which keeps a read after the transaction has settled from waiting on an event that already fired.
// Its rejection is handled here so a failed upgrade nobody reads leaves no unhandled rejection. It is logged only when
// The transaction carries an error of its own: a throw in the upgrade is logged by the open, and its abort carries none
export const wrapUpgradeTransaction = <TSchema extends DatabaseSchema>(
  transaction: IDBTransaction,
): DatabaseTransaction<TSchema, DatabaseStoreName<TSchema>, "versionchange"> => {
  const done = getTransactionDone(transaction);
  const logUpgradeFailure = getSynchronizedFunction(() =>
    getResultAsync(() => done).match(noop, (error) => {
      if (transaction.error) console.error(error);
    }),
  );
  logUpgradeFailure();

  return {
    get done() {
      return done;
    },
    objectStore: getTransactionObjectStore<TSchema, "versionchange">(transaction),
  };
};
