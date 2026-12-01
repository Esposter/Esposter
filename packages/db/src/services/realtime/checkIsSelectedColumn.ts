import { checkIsRecord } from "@esposter/shared";

// Drizzle's column config picks its mode from the values in it: any `true` selects only the `true` columns, while a
// Config of only `false`s selects every other column. A config with no value at all selects none
export const checkIsSelectedColumn = (configured: unknown, key: string) => {
  if (!checkIsRecord(configured)) return true;
  const values = Object.values(configured);
  if (values.includes(true)) return configured[key] === true;
  return values.includes(false) && configured[key] !== false;
};
