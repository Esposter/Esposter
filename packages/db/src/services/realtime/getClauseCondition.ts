// Whether a clause keyword's text opens a condition, or a clause that only shapes the rows a statement returns. Text
// That opens neither leaves the clause in force as it was
export const getClauseCondition = (text: string) => {
  if (/\b(?:where|having)\b/iu.test(text)) return true;
  if (/\b(?:select|from|group\s+by|order\s+by|limit|offset)\b/iu.test(text)) return false;
  return undefined;
};
