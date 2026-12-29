// The buffer behind each typed array a value holds, however deep, each once
export const collectBuffers = (value: unknown): ArrayBufferLike[] => {
  if (ArrayBuffer.isView(value)) return [value.buffer];
  if (typeof value !== "object" || !value) return [];
  return [...new Set(Object.values(value).flatMap((held) => collectBuffers(held)))];
};
