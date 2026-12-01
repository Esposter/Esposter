export const trimBlankLines = (lines: string[]): string[] => {
  const first = lines.findIndex((line) => Boolean(line.trim()));
  const last = lines.findLastIndex((line) => Boolean(line.trim()));
  return first === -1 ? [] : lines.slice(first, last + 1);
};
