import { NotFoundError } from "@esposter/shared";

// The game's content lives in flat asset arrays keyed by one of their fields, so every lookup is a find-or-throw. It
// Hands out a copy rather than the definition itself: callers go on to give what they looked up a quantity, a position
// Or a state of their own, and writing that onto the definition would reach everything built from it afterwards
export const getByField = <TItem, TField extends keyof TItem>(
  items: TItem[],
  field: TField,
  value: TItem[TField],
  readerName: string,
) => {
  const item = items.find((currentItem) => currentItem[field] === value);
  if (!item) throw new NotFoundError(readerName, String(value));
  return structuredClone(item);
};
