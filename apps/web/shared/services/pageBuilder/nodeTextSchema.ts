import { MAX_NODE_TEXT_LENGTH } from "#shared/services/pageBuilder/constants";
import { createNormalizedStringSchema } from "@esposter/shared";
import { z } from "zod";

// The visible text a node carries: a label, a title, a tooltip's text or one line of a typed text
export const nodeTextSchema = createNormalizedStringSchema(MAX_NODE_TEXT_LENGTH).pipe(z.string().min(1));
