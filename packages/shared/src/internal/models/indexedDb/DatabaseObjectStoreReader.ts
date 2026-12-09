import type { DatabaseIndex } from "#src/internal/models/indexedDb/DatabaseIndex";
import type { DatabaseStoreName } from "#src/internal/models/indexedDb/DatabaseStoreName";
import type { DatabaseIndexName } from "#src/models/indexedDb/DatabaseIndexName";
import type { DatabaseSchema } from "#src/models/indexedDb/DatabaseSchema";

export interface DatabaseObjectStoreReader<
  TSchema extends DatabaseSchema,
  TStoreName extends DatabaseStoreName<TSchema>,
> {
  get: (key: TSchema[TStoreName]["key"]) => Promise<TSchema[TStoreName]["value"] | undefined>;
  getAll: (
    query?: IDBKeyRange | null | TSchema[TStoreName]["key"],
    count?: number,
  ) => Promise<TSchema[TStoreName]["value"][]>;
  getAllKeys: (
    query?: IDBKeyRange | null | TSchema[TStoreName]["key"],
    count?: number,
  ) => Promise<TSchema[TStoreName]["key"][]>;
  index: <TIndexName extends DatabaseIndexName<TSchema, TStoreName>>(
    name: TIndexName,
  ) => DatabaseIndex<TSchema, TStoreName, TIndexName>;
}
