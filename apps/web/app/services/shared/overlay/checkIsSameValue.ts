// Whether two values of a row's column are the same. A Date is the same as another Date at the same time
export const checkIsSameValue = (value: unknown, other: unknown): boolean =>
  value instanceof Date && other instanceof Date ? value.getTime() === other.getTime() : value === other;
