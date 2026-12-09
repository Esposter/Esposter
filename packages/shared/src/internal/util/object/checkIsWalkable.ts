// Only an object tagged `Object` is walked.
// So a class instance and a reactive proxy of one are walked as a plain Object.
// Built-ins that carry internal slots (Date, Map, Set, RegExp, typed arrays, Promise, Blob) are kept by reference.
// Functions are kept by reference too.
export const checkIsWalkable = (value: unknown): value is object =>
  Object.prototype.toString.call(value) === "[object Object]";
