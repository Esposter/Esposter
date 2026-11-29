// A size in bytes as the gigabytes or megabytes a reader can judge, to one decimal place
export const formatBytes = (bytes: number): string => {
  const gigabytes = bytes / 1_000_000_000;
  return gigabytes >= 1 ? `${gigabytes.toFixed(1)} GB` : `${(bytes / 1_000_000).toFixed(1)} MB`;
};
