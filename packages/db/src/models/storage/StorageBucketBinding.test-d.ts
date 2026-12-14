import type { StorageBucketBinding } from "#src/models/storage/StorageBucketBinding";
import type { ChargedStorageBucket } from "@esposter/db-schema";

import { describe, expect, expectTypeOf, test } from "vitest";

describe("storageBucketBinding type", () => {
  test("chargedStorageBucket", () => {
    expect.hasAssertions();

    // A delete on a charged handle would skip the release, and every other file still compiles if the type allows it
    expectTypeOf<
      "delete" extends keyof StorageBucketBinding<ChargedStorageBucket> ? true : false
    >().toEqualTypeOf<false>();
  });
});
