// The keys a delete names, which R2 takes as one key or a list of them
export const getDeletedKeys = (keys: unknown): string[] => {
  if (typeof keys === "string") return [keys];
  return Array.isArray(keys) ? keys.filter((key): key is string => typeof key === "string") : [];
};
