// The notes of a question's note table that two rows carry word for word. A note several rows share is one row naming
// Each of their paths, so the table says it once
const NOTE_ROW_REGEX = /^\|(?<unit>[^|]*)\|(?<note>.*)\|\s*$/u;
const NOTE_HEADER_REGEX = /^\|\s*Unit\s*\|\s*Notes\s*\|\s*$/u;

export const getDuplicateNoteFindings = (label: string, text: string): string[] => {
  const lines = text.split("\n");
  const headerIndex = lines.findIndex((line) => NOTE_HEADER_REGEX.test(line));
  if (headerIndex === -1) return [];

  const noteCounts = new Map<string, number>();
  for (const line of lines.slice(headerIndex + 2)) {
    const note = NOTE_ROW_REGEX.exec(line)?.groups?.note?.trim();
    if (note === undefined) break;
    // A row with no note shares nothing, and the stale-row check owns it
    if (note) noteCounts.set(note, (noteCounts.get(note) ?? 0) + 1);
  }
  return [...noteCounts]
    .filter(([, count]) => count > 1)
    .map(
      ([note, count]) => `duplicate note in ${label}: ${count} rows carry "${note}", so one row names all their paths`,
    );
};
