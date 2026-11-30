import { MEBIBYTE } from "@esposter/shared";

// A byte count as mebibytes, to two places
export const toMebibytes = (bytes: number) => (bytes / MEBIBYTE).toFixed(2);
