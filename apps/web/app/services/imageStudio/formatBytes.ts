// A size in bytes as the gigabytes or megabytes a reader can judge, to one decimal place
export const formatBytes = (bytes: number): string => {
  const megabytes = (bytes / 1_000_000).toFixed(1);
  // Judged after rounding, so a size just under a gigabyte never reads as a thousand megabytes
  return Number(megabytes) >= 1000 ? `${(bytes / 1_000_000_000).toFixed(1)} GB` : `${megabytes} MB`;
};
