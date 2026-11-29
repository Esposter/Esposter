// The last line of a step's output, which a step prints its result on, the trailing newline aside
export const readLastLine = (output: string): string => output.trimEnd().split("\n").at(-1) ?? "";
