import type { DerivedFieldsTableName } from "#shared/models/db/derived/ReadDerivedFieldsInput";

import { getDerivedDeclarations, postsInPost } from "@esposter/db-schema";

// The table whose derived values the client holds: the post rows, comments included
export const POST_DERIVED_TABLE: DerivedFieldsTableName = "post_posts";
// The derived columns the post table declares, which are the fields of PostDerivedFields the store holds
export const POST_DERIVED_DECLARATIONS = getDerivedDeclarations(postsInPost);
export const POST_DERIVED_FIELD_NAMES = new Set(POST_DERIVED_DECLARATIONS.map(({ name }) => name));
