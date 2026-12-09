import type { DatabaseIndexCreator } from "#src/internal/models/indexedDb/DatabaseIndexCreator";
import type { DatabaseObjectStore } from "#src/internal/models/indexedDb/DatabaseObjectStore";
import type { DatabaseObjectStoreReader } from "#src/internal/models/indexedDb/DatabaseObjectStoreReader";
import type { DatabaseObjectStoreWriter } from "#src/internal/models/indexedDb/DatabaseObjectStoreWriter";
import type { DatabaseStoreName } from "#src/internal/models/indexedDb/DatabaseStoreName";
import type { DatabaseIndexName } from "#src/models/indexedDb/DatabaseIndexName";
import type { DatabaseSchema } from "#src/models/indexedDb/DatabaseSchema";

import { requestToPromise } from "#src/internal/services/indexedDb/requestToPromise";
import { wrapIndex } from "#src/internal/services/indexedDb/wrapIndex";

export const wrapObjectStore = <
  TSchema extends DatabaseSchema,
  TStoreName extends DatabaseStoreName<TSchema>,
  TMode extends IDBTransactionMode,
>(
  objectStore: IDBObjectStore,
): DatabaseObjectStore<TSchema, TStoreName, TMode> => {
  const reader: DatabaseObjectStoreReader<TSchema, TStoreName> = {
    get: (key) => requestToPromise(objectStore.get(key)),
    getAll: (query, count) => requestToPromise(objectStore.getAll(query, count)),
    getAllKeys: (query, count) => requestToPromise(objectStore.getAllKeys(query, count)),
    index: <TIndexName extends DatabaseIndexName<TSchema, TStoreName>>(name: TIndexName) =>
      wrapIndex<TSchema, TStoreName, TIndexName>(objectStore.index(name)),
  };
  const writer: DatabaseObjectStoreWriter<TSchema, TStoreName> = {
    delete: (query) => requestToPromise(objectStore.delete(query)),
    put: (value, key) => requestToPromise(objectStore.put(value, key)),
  };
  const creator: DatabaseIndexCreator<TSchema, TStoreName> = {
    createIndex: (name, keyPath, options) => {
      objectStore.createIndex(name, keyPath, options);
    },
  };
  /* oxlint-disable typescript/no-unsafe-type-assertion -- limit: methods the type keeps, which this function cannot
     resolve because the mode is the caller's and selects which of them the type keeps */
  /* oxlint-disable-next-line selector-ban/no-restricted-syntax -- limit: function cannot resolve the conditional it
     returns */
  return { ...reader, ...writer, ...creator } as unknown as DatabaseObjectStore<TSchema, TStoreName, TMode>;
  // oxlint-enable typescript/no-unsafe-type-assertion
};
