import type { PostDerivedFields } from "#src/models/derived/PostDerivedFields";

import { POST_DERIVED_FIELD_NAMES } from "#src/services/derived/constants";

// Whether a declared column is one of the fields the store holds for a post, which narrows its name to that field
export const checkIsPostDerivedField = (name: string): name is keyof PostDerivedFields =>
  POST_DERIVED_FIELD_NAMES.has(name);
