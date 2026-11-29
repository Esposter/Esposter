// A row is removed once its tombstone is set, so a removed row contributes nothing to what it was counted in
export const checkIsTombstone = (row: object): boolean => {
  const deletedAt: unknown = Reflect.get(row, "deletedAt");
  return Boolean(deletedAt);
};
