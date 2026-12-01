// Formats a band's mean error to two decimals, or a dash where the band holds no pixel
export const formatError = (error: number | undefined): string => (error === undefined ? "-" : error.toFixed(2));
