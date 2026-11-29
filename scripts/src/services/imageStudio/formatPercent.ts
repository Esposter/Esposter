// A relative difference as a percentage to two decimal places, which is how the report reads it
export const formatPercent = (relativeDifference: number): string => `${(relativeDifference * 100).toFixed(2)}%`;
