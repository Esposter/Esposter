export interface TakeOne {
  // An array-like rather than an array, so a typed array's read is its element and not the union of every member
  <T extends ArrayLike<unknown>>(values: T, index?: number): T[number];
  /* oxlint-disable-next-line selector-ban/no-restricted-syntax -- exception: takeOne types an array's element and a
     record's value with two signatures, since one conditional signature would need a cast in its implementation */
  <T extends object>(values: T, index: keyof T): T[keyof T];
}
