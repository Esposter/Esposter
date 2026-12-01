// The hand-written and generated counts of one finding row, read as the session prints them
export const formatSplitCount = ({ generated, handWritten }: { generated: number; handWritten: number }): string =>
  `${handWritten} hand-written  ${generated} generated`;
