import type { PostCountsRow } from "#shared/models/db/post/PostCountsRow";

import { readDerivedFields } from "#server/services/derived/readDerivedFields";
import { router } from "#server/trpc/index";
import { standardRateLimitedProcedure } from "#server/trpc/procedure/standardRateLimitedProcedure";
import { readDerivedFieldsInputSchema } from "#shared/models/db/derived/ReadDerivedFieldsInput";

// The derived fields of rows by table and key.
// The post counts are the one table's fields read so far, which is why the answer is typed as the post counts.
export const derivedRouter = router({
  readFields: standardRateLimitedProcedure
    .input(readDerivedFieldsInputSchema)
    .query<PostCountsRow[]>(({ ctx, input }) => readDerivedFields(ctx.db, input.table, input.keys)),
});
