// A subquery's selection is a proxy that throws on reading a raw SQL field with no alias, such as a count's `sql\`1\``,
// Which no column reference can name anyway. Its descriptors read the fields it was built from, past the proxy's get
export const getOwnFieldValues = (selectedFields: Record<string, unknown>): Record<string, unknown> =>
  Object.fromEntries(
    Object.keys(selectedFields).map((name) => [name, Object.getOwnPropertyDescriptor(selectedFields, name)?.value]),
  );
