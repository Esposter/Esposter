import { MEBIBYTE } from "#src/services/shared/constants";

// A byte count as mebibytes, to two places
export const toMebibytes = (bytes: number) => (bytes / MEBIBYTE).toFixed(2);
