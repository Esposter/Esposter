import type { PostDerivedFields } from "#src/models/derived/PostDerivedFields";

// A row's derived values as the store holds them, with the version of the row they were read at
export interface HeldDerivedRow {
  values: Partial<PostDerivedFields>;
  version: number;
}
