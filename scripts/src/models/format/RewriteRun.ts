import type { RewrittenFile } from "#src/models/format/RewrittenFile";

// A run of formatter work over some paths: the files of a run it cannot finish, walked one at a time, or the paths one
// Formatter run would rewrite
export type RewriteRun = { files: Generator<RewrittenFile> } | { paths: string[] };
