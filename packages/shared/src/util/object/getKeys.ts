// An object's own enumerable string keys in its own order, typed as its keys, which reads an ordered value set's names
// Off the set itself
export const getKeys = <T extends object>(value: T): (keyof T & string)[] =>
  /* oxlint-disable-next-line typescript/no-unsafe-type-assertion -- limit: Object.keys types every key as a bare
     string, since a value may carry keys its type does not name, and only the caller's exact object narrows it */
  Object.keys(value) as (keyof T & string)[];
