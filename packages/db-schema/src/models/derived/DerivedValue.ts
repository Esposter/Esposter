import type { DERIVED_VALUE_KEY } from "#src/services/derived/constants";
import type { ColumnBuilderBaseConfig, ColumnType } from "drizzle-orm";

// A derived column's value as its row types it, branded. An optional brand keeps a plain number assignable where the
// Server writes the value, and `DerivedKeys` finds the derived columns by it
export type DerivedValue<TConfig extends ColumnBuilderBaseConfig<ColumnType>> = {
  [DERIVED_VALUE_KEY]?: true;
} & (TConfig extends { $type: infer TType } ? TType : TConfig["data"]);
