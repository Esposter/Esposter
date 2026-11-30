import type { RecordedRows } from "#src/models/realtime/RecordedRows";
import type { Recorder } from "#src/models/realtime/Recorder";
import type { BeforeRead } from "#src/services/realtime/getBeforeReads";
import type { widenUnreturnedWrite } from "#src/services/realtime/widenUnreturnedWrite";

import { batchStatements } from "#src/services/realtime/batchStatements";
import { getBeforeRows } from "#src/services/realtime/getBeforeRows";
import { runWidenedWrite } from "#src/services/realtime/runWidenedWrite";

// Runs a statement with the reads it needs before it, and returns what it resolved to with the rows of those reads. The
// Statement awaited alone is run as it is, so its own `then` runs it
export const runStatement = async (
  recorder: Recorder,
  executed: ReturnType<typeof widenUnreturnedWrite>,
  reads: BeforeRead[],
): Promise<{ before: RecordedRows[]; result: unknown }> => {
  if (reads.length === 0)
    return {
      before: [],
      result: executed.answer ? await runWidenedWrite(executed.statement) : await executed.statement,
    };
  const results = await batchStatements(recorder.database, [...reads.map(({ select }) => select), executed.statement]);
  return { before: getBeforeRows(reads, results, 0), result: results[reads.length] };
};
