import type { Draft } from "#src/models/shared/overlay/Draft";
import type { Entry } from "#src/models/shared/overlay/Entry";
import type { PostInPost } from "@esposter/db-schema";

import { postTable } from "#src/services/post/overlay/constants";

// A post the write creates, drawn at once with no version until the server names one. A reply moves the count of each
// Post above it, and the chain the caller names is every one of them, so each is read by its key, held or not, and a
// Write to any of them queues behind the reply
export const getSetPostEntry =
  (post: Draft<PostInPost>, ancestorIds: string[]): Entry =>
  (view) => {
    for (const id of ancestorIds) view.get(postTable, [id]);
    view.set(postTable, [post.id], post);
  };
