// A wrapped reason reads the same whatever its line breaks, so each run of whitespace is collapsed to one space
export const normaliseReason = (reason: string): string => reason.replaceAll(/\s+/gu, " ").trim();
