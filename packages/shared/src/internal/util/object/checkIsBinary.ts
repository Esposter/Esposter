// A shared buffer is a global only where the page is cross-origin isolated, so its constructor is looked up rather than
// Named
export const checkIsBinary = (value: unknown): value is ArrayBuffer | ArrayBufferView | SharedArrayBuffer =>
  ArrayBuffer.isView(value) ||
  value instanceof ArrayBuffer ||
  (typeof SharedArrayBuffer !== "undefined" && value instanceof SharedArrayBuffer);
