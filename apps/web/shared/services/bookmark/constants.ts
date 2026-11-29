import type { PageSort } from "@esposter/db-schema";

import { SortOrder } from "@esposter/db-schema";

// Ascending on the path, which the primary key holds once per reader, so a page is a range scan of their own bookmarks
export const BOOKMARK_PAGE_SORT = { keys: ["path"], order: SortOrder.Asc } as const satisfies PageSort<"path">;
