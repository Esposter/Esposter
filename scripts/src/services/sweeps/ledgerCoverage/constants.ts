// A trailer value is `<ledger> | <paths>`: the paths of a file question, or an entity ledger's row.
// With backticks dropped from the second field.
// A carried trailer adds `| <date> · <model>` for a pass no trailer recorded
export const TRAILER_VALUE_SEPARATOR = " | ";
// What the status prints for a unit no pass has read
export const OPEN_CELL = "—";
// A date and the model that read on it, `<date> · <model>`, as a carried trailer and the status both write them.
// A sample's value is `<size> · <defects>` the same way
export const SWEPT_CELL_SEPARATOR = " · ";
// The separator a unit cell puts between its directory and what it names of it, `dir — a, b` or `dir — the rest`
export const UNIT_CELL_SEPARATOR = " — ";
// What a unit cell's tail says when it names the directory's files no other unit holds
export const UNIT_CELL_REST = "the rest";
// How many open cells a question's sample draws, or every one of them where a question holds fewer
export const SAMPLE_SIZE = 30;
// The index rows that are not questions over files: a ledger with a table of its own, and `docs`.
// Its rows are its `docs/content` and `docs/skills` ledgers
export const OWN_TABLE_LEDGERS: readonly string[] = ["component-reference", "docs"];
// The separator a sample line puts between its unit and its questions, `<unit> :: <question>, <question>…`
export const SAMPLE_UNIT_SEPARATOR = " :: ";
// The separator between a sample line's questions
export const SAMPLE_LEDGER_SEPARATOR = ", ";
// The file a sample is cut into for a reader, one batch a file, named by its number and this extension
export const BATCH_FILE_EXTENSION = ".txt";
// The file a reader writes its judgements into, one a line, beside the batch it was handed
export const READER_OUTPUT_EXTENSION = ".jsonl";
// The file a fixer is handed its units in, one batch of units a file
export const FIXER_UNIT_FILE_EXTENSION = ".json";
// The file a fixer writes its answers into, one finding a line
export const FIXER_RESULT_FILE_EXTENSION = ".result.jsonl";
// The first day a trailer's unit names paths. A trailer from an earlier day named a unit of a list since retired,
// Which the migration commits restate as paths, so it is history and covers no file
export const PATH_TRAILERS_FROM = "2026-12-15";
// The most files and bytes one reading cluster holds, so a reader is handed what one sitting reads whatever the files
// Are: a file past the bytes reads alone
export const CLUSTER_FILE_CAP = 20;
export const CLUSTER_BYTE_CAP = 150_000;
