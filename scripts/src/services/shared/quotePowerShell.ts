// A text as a PowerShell literal string, which expands nothing in it and escapes a single quote by doubling it
export const quotePowerShell = (text: string): string => `'${text.replaceAll("'", "''")}'`;
