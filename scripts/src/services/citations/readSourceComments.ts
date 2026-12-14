import type { CitingPage } from "#src/models/shared/CitingPage";
import type { SourceWordCache } from "#src/models/sweeps/staleNames/SourceWordCache";

// The comments of every source file the stale-names scan reads, each as a page of its own, so the judgement a page's
// Citations get reads them the same way. A generated file is left out, as its words are. The entries are the caller's
// Read, so a test that also reads the names reads the tree's source files once
export const readSourceComments = (sourceEntries: SourceWordCache): CitingPage[] =>
  Object.entries(sourceEntries.entries).map(([path, { comments }]) => ({ path, text: comments.join("\n") }));
