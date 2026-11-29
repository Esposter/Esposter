export const checkHasRecord = (list: unknown[]): boolean =>
  list.some((item) => typeof item === "object" && item !== null);
