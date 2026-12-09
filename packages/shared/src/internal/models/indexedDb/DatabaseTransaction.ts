import type { DatabaseObjectStore } from "#src/internal/models/indexedDb/DatabaseObjectStore";
import type { DatabaseStoreName } from "#src/internal/models/indexedDb/DatabaseStoreName";
import type { DatabaseSchema } from "#src/models/indexedDb/DatabaseSchema";

export interface DatabaseTransaction<
  TSchema extends DatabaseSchema,
  TStoreName extends DatabaseStoreName<TSchema>,
  TMode extends IDBTransactionMode,
> {
  done: Promise<void>;
  objectStore: <TName extends TStoreName>(name: TName) => DatabaseObjectStore<TSchema, TName, TMode>;
}
