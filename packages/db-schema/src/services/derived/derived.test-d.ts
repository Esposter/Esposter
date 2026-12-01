import type { DerivedDraft } from "#src/models/derived/DerivedDraft";
import type { DerivedKeys } from "#src/models/derived/DerivedKeys";
import type { PostInPost } from "#src/schema/post/postsInPost";

import { describe, expect, expectTypeOf, test } from "vitest";

declare const row: PostInPost;
declare function writeDraft(draft: DerivedDraft<PostInPost>): void;

describe("derived type", () => {
  test("a client write to a derived key is a type error", () => {
    expect.hasAssertions();

    expectTypeOf<DerivedKeys<PostInPost>>().toEqualTypeOf<
      "ancestorIds" | "commentCount" | "depth" | "likeCount" | "ranking"
    >();

    // @ts-expect-error A derived key is readonly in a row, so a client write to it is refused
    row.likeCount = 0;
    row.description = "";
  });

  test("a draft of a new row omits its derived keys", () => {
    expect.hasAssertions();

    expectTypeOf<DerivedDraft<PostInPost>>().not.toHaveProperty("likeCount");

    // @ts-expect-error A derived key is no field of a draft, so one set on it is an error
    writeDraft({ description: "", likeCount: 0 });
  });

  test("a plain number stays assignable where the server writes the derived value", () => {
    expect.hasAssertions();

    expectTypeOf<number>().toExtend<PostInPost["likeCount"]>();
  });

  test("a column typed any is no derived column", () => {
    expect.hasAssertions();

    // oxlint-disable-next-line typescript/no-explicit-any -- limit: the case under test is an `any` column
    expectTypeOf<DerivedKeys<{ anything: any; description: string }>>().toEqualTypeOf<never>();
  });
});
