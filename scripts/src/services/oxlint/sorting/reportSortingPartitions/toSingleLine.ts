export const toSingleLine = (text: string): string => text.replaceAll(/\s{2,}/gu, " ").trim();
