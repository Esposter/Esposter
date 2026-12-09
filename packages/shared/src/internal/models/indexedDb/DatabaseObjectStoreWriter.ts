import type { DatabaseStoreName } from "#src/internal/models/indexedDb/DatabaseStoreName";
import type { DatabaseSchema } from "#src/models/indexedDb/DatabaseSchema";

export interface DatabaseObjectStoreWriter<
  TSchema extends DatabaseSchema,
  TStoreName extends DatabaseStoreName<TSchema>,
> {
  delete: (query: IDBKeyRange | TSchema[TStoreName]["key"]) => Promise<void>;
  put: (value: TSchema[TStoreName]["value"], key?: TSchema[TStoreName]["key"]) => Promise<TSchema[TStoreName]["key"]>;
}
