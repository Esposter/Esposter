// The output file a backgrounded command writes, as the Bash tool's answer names it
// Output is being written to: <path>
export const getOutputPath = (text: string): string | undefined =>
  /Output is being written to: (?<path>.+?\.output)/u.exec(text)?.groups?.path;
