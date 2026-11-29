// @vitest-environment nuxt
import type { PostCountsRow } from "#shared/models/db/post/PostCountsRow";

import { MAX_DERIVED_FIELDS_KEYS_PER_READ } from "#shared/models/db/derived/ReadDerivedFieldsInput";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useDerivedStore } from "#src/store/derived/index";
import { waitForSynchronizedFunctions } from "@esposter/shared";
import { v7 } from "uuid";
import { describe, expect, test, vi } from "vitest";

describe(useDerivedStore, () => {
  const { trpcMsw } = setupMswTrpc();
  const tableName = "post_posts";
  const postId = v7();
  const pendingWrite = {};
  const countVersion = 1;

  // A read takes at most MAX_DERIVED_FIELDS_KEYS_PER_READ keys, so more keys than that are read chunk by chunk rather
  // Than refused whole, and the server never sees a list it would reject
  test("a read of more keys than the cap is answered in chunks", async () => {
    expect.hasAssertions();

    const readFields = vi.fn<(keys: string[]) => PostCountsRow[]>(() => []);
    trpcMsw.derived.readFields.query(({ input }) => readFields(input.keys));
    const postIds = Array.from({ length: MAX_DERIVED_FIELDS_KEYS_PER_READ + 1 }, () => v7());
    const derivedStore = useDerivedStore();
    const { refreshDerivedInBackground } = derivedStore;

    refreshDerivedInBackground(postIds);
    await waitForSynchronizedFunctions();

    expect(readFields.mock.calls.map(([keysChunk]) => keysChunk.length)).toStrictEqual([
      MAX_DERIVED_FIELDS_KEYS_PER_READ,
      1,
    ]);
  });

  // A write's prediction is held over the value a read lands while the write is pending, so the viewer keeps seeing the
  // Change until the write settles
  test("a read landing during a pending write keeps the prediction", () => {
    expect.hasAssertions();

    const derivedStore = useDerivedStore();
    const { arriveDerived, getDerived, predict } = derivedStore;
    arriveDerived(tableName, postId, countVersion, { commentCount: 0, likeCount: 2 });
    predict(pendingWrite, [{ change: { by: 1 }, field: "likeCount", id: postId, table: tableName }]);

    arriveDerived(tableName, postId, countVersion, { commentCount: 0, likeCount: 2 });

    expect(getDerived(tableName, postId)?.likeCount).toBe(3);
  });

  // A count moves in the write that raises its post's version, so a read that was answered before a newer count landed
  // Holds an older version, and it does not put that count back
  test("an older read never overwrites a newer held value", () => {
    expect.hasAssertions();

    const derivedStore = useDerivedStore();
    const { arriveDerived, getDerived } = derivedStore;
    arriveDerived(tableName, postId, 2, { commentCount: 0, likeCount: 2 });

    const isApplied = arriveDerived(tableName, postId, countVersion, { commentCount: 0, likeCount: 1 });

    expect(isApplied).toBe(false);
    expect(getDerived(tableName, postId)?.likeCount).toBe(2);
  });

  // A count answer names the counts alone, so the inherited values the post was held with stay held: a reply under the
  // Post reads them, and a vote moves none of them
  test("a count answered at a newer version keeps the inherited values held", () => {
    expect.hasAssertions();

    const derivedStore = useDerivedStore();
    const { arriveDerived, getDerived } = derivedStore;
    arriveDerived(tableName, postId, countVersion, { ancestorIds: [], commentCount: 0, depth: 0, likeCount: 1 });

    arriveDerived(tableName, postId, countVersion + 1, { commentCount: 0, likeCount: 2 });

    expect(getDerived(tableName, postId)).toStrictEqual({ ancestorIds: [], commentCount: 0, depth: 0, likeCount: 2 });
  });

  // An answer holds the value the server kept at the version it carries, and settling the write drops its prediction,
  // So the answer's value is the one shown
  test("an answer replaces the prediction at the version it carries", () => {
    expect.hasAssertions();

    const derivedStore = useDerivedStore();
    const { arriveDerived, getDerived, predict, settle } = derivedStore;
    arriveDerived(tableName, postId, countVersion, { commentCount: 0, likeCount: 2 });
    predict(pendingWrite, [{ change: { by: 1 }, field: "likeCount", id: postId, table: tableName }]);

    arriveDerived(tableName, postId, countVersion + 1, { commentCount: 0, likeCount: 3 });
    settle(pendingWrite);

    expect(getDerived(tableName, postId)?.likeCount).toBe(3);
  });
});
