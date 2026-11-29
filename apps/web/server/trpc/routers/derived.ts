import type { PostCountsRow } from "#shared/models/db/post/PostCountsRow";

import { readDerivedFields } from "#server/services/derived/readDerivedFields";
import { router } from "#server/trpc/index";
import { standardRateLimitedProcedure } from "#server/trpc/procedure/standardRateLimitedProcedure";
import { readDerivedFieldsInputSchema } from "#shared/models/db/derived/ReadDerivedFieldsInput";

// The derived fields of rows by table and key.
// The post counts are the one table's fields read so far, which is why the answer is typed as the post counts.
export const derivedRouter = router({
  // The counts the server keeps on each post, read in one statement for the posts a client has marked as changed. The
  // Server adjusts a count in the same batch as the write that changes it, so only this read says what it is now. Each
  // Count names the post's version, since a count moves with the row that holds it, so a client orders the two by it
  readFields: standardRateLimitedProcedure
    .input(readDerivedFieldsInputSchema)
    .query<PostCountsRow[]>(({ ctx, input }) => readDerivedFields(ctx.db, input.table, input.keys)),
});
