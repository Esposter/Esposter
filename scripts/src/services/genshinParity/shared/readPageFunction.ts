import type { Page } from "playwright";
import type { z } from "zod";

import { getResult, InvalidOperationError, Operation } from "@esposter/shared";

// The value of a function the witness page exposes on its window, called with no arguments and parsed by the schema its
// Caller reads it by, so a page that answers in another shape is refused where the value is read
export const readPageFunction = async <T>(page: Page, name: string, schema: z.ZodType<T>): Promise<T> => {
  const value = await page.evaluate(
    (functionName): unknown => Reflect.apply(Reflect.get(window, functionName), window, []),
    name,
  );
  return getResult(() => schema.parse(value)).match(
    (parsedValue) => parsedValue,
    (error) => {
      throw new InvalidOperationError(Operation.Read, name, error.message);
    },
  );
};
