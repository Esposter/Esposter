// What a trailer's unit text is resolved against to name the files it covers
export interface LedgerEventExpansion {
  // The tracked files under each tracked path, each file under itself and every folder above it
  pathFilesMap: ReadonlyMap<string, readonly string[]>;
  // The tracked files each file-based question judges
  questionFiles: Readonly<Record<string, readonly string[]>>;
}
