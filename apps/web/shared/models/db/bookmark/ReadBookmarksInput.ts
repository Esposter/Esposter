import { BOOKMARK_PAGE_SORT } from "#shared/services/bookmark/constants";
import { createPageInputSchema } from "@esposter/db-schema";

export const readBookmarksInputSchema = createPageInputSchema(BOOKMARK_PAGE_SORT);
