import type { DerivedColumnEntry } from "#src/models/derived/DerivedColumnEntry";
import type { SQLiteTable } from "drizzle-orm/sqlite-core";

import { DerivedKind } from "@esposter/db-schema";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { getTableColumns } from "drizzle-orm";

// An aggregate's contributor is resolved by its name across every store, so a name the schema lacks, or an input that
// Contributor lacks, fails the generation here rather than the write it would have driven
export const checkDerivedContributor = (entry: DerivedColumnEntry, tableMap: Map<string, SQLiteTable>): void => {
  if (entry.kind !== DerivedKind.Aggregate) return;

  const subject = `${entry.table}.${entry.name}`;
  const contributor = tableMap.get(entry.contributor);
  if (contributor === undefined)
    throw new InvalidOperationError(Operation.Create, subject, `names no contributor table, ${entry.contributor}`);

  const contributorColumnNames = Object.keys(getTableColumns(contributor));
  const missingInput = entry.inputs.find((input) => !contributorColumnNames.includes(input));
  if (missingInput !== undefined)
    throw new InvalidOperationError(
      Operation.Create,
      subject,
      `names a missing input, ${missingInput}, which ${entry.contributor} lacks`,
    );
};
