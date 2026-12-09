import { MAX_NODE_TEXT_LENGTH } from "#shared/services/pageBuilder/constants";
import { createNormalizedStringSchema } from "@esposter/shared";
import { z } from "zod";

// The visible text a node carries: a label, a title, a tooltip's text or one line of a typed text. The minimum is read
// After the trim, and the limit is restated on the output side, which is the side the JSON schema reads
export const nodeTextSchema = createNormalizedStringSchema(MAX_NODE_TEXT_LENGTH).pipe(
  z.string().min(1).max(MAX_NODE_TEXT_LENGTH),
);
