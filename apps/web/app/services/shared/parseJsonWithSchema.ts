import type { z } from "zod";

import { getResult } from "@esposter/shared";

// Text that does not parse is logged, and text the schema refuses is read as none: a caller gets the value or nothing
export const parseJsonWithSchema = <Output>(json: string, schema: z.ZodType<Output>) => {
  /* oxlint-disable-next-line no-restricted-properties -- exception: the schema reads its instants as ISO strings
     itself, so there is no Date for a reviver to restore */
  const parsedJson: unknown = getResult(() => JSON.parse(json))
    .orTee(console.error)
    .unwrapOr(undefined);
  const result = schema.safeParse(parsedJson);
  return result.success ? result.data : undefined;
};
