// The walk over unknown: a recursive rebuild of a generic value has no type the compiler can carry through, so the one
// Claim that it keeps the value's shape is stated once, on the export
export const replaceStrings = (value: unknown, replace: (value: string) => string): unknown => {
  if (typeof value === "string") return replace(value);
  else if (Array.isArray(value)) return value.map((item) => replaceStrings(item, replace));
  else if (value === null || typeof value !== "object" || value instanceof Date) return value;
  else
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, item]) => item !== undefined)
        .map(([key, item]) => [key, replaceStrings(item, replace)]),
    );
};
