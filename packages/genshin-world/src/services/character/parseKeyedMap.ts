import { z } from "zod";

// The rows of a table parsed by their schema, as a map from the field each row is keyed by
export const parseKeyedMap = <Row extends Record<Key, unknown>, Key extends PropertyKey>(
  rowSchema: z.ZodType<Row>,
  rows: unknown,
  key: Key,
): Map<Row[Key], Row> =>
  new Map(
    z
      .array(rowSchema)
      .parse(rows)
      .map((row): [Row[Key], Row] => [row[key], row]),
  );
