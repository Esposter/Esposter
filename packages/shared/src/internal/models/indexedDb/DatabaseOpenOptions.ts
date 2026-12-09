import type { DatabaseStoreName } from "#src/internal/models/indexedDb/DatabaseStoreName";
import type { DatabaseTransaction } from "#src/internal/models/indexedDb/DatabaseTransaction";
import type { UpgradeDatabase } from "#src/internal/models/indexedDb/UpgradeDatabase";
import type { DatabaseSchema } from "#src/models/indexedDb/DatabaseSchema";

export interface DatabaseOpenOptions<TSchema extends DatabaseSchema = DatabaseSchema> {
  blocked?: (currentVersion: number, blockedVersion: null | number) => void;
  blocking?: (currentVersion: number, blockedVersion: null | number) => void;
  terminated?: () => void;
  upgrade?: (
    database: UpgradeDatabase<TSchema>,
    oldVersion: number,
    newVersion: null | number,
    transaction: DatabaseTransaction<TSchema, DatabaseStoreName<TSchema>, "versionchange">,
  ) => void;
}
