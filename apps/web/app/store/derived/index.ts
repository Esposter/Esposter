import type { DerivedFieldsTableName } from "#shared/models/db/derived/ReadDerivedFieldsInput";
import type { DerivedPrediction } from "#src/models/derived/DerivedPrediction";
import type { PendingPredictions } from "#src/models/derived/PendingPredictions";
import type { PostDerivedFields } from "#src/models/derived/PostDerivedFields";

import { MAX_DERIVED_FIELDS_KEYS_PER_READ } from "#shared/models/db/derived/ReadDerivedFieldsInput";
import { createBatchedRefresh } from "#src/services/shared/createBatchedRefresh";
import { chunk, getSynchronizedFunction, settleAll } from "@esposter/shared";

interface HeldDerivedRow {
  values: Partial<PostDerivedFields>;
  version: number;
}

const applyPrediction = (
  values: Partial<PostDerivedFields> | undefined,
  { change, field }: DerivedPrediction,
): Partial<PostDerivedFields> | undefined => {
  if ("value" in change) return { ...values, [field]: change.value };

  const held = values?.[field];
  return values && typeof held === "number" ? { ...values, [field]: held + change.by } : values;
};

// The one owner of the values the server derives on rows, by table and row id. A value is held at its row's version,
// Since a derived value moves in the write that raises that version, and a read that answers at an older version does
// Not put a value back. Every display of a derived value reads through here, shown with the predictions of the writes
// Still pending, so a write is drawn at once and the server's answer settles it
export const useDerivedStore = defineStore("derived", () => {
  const heldRows = ref(new Map<DerivedFieldsTableName, Map<string, HeldDerivedRow>>());
  // Shallow, since a token is an identity the store matches and never reads into
  const pendingPredictions = shallowRef<PendingPredictions[]>([]);
  // Held at the row's version or a later one. An arrival at the held version fills the values it names
  const arriveDerived = (
    table: DerivedFieldsTableName,
    id: string,
    version: number,
    values: Partial<PostDerivedFields>,
  ): boolean => {
    const rows = heldRows.value.get(table) ?? new Map<string, HeldDerivedRow>();
    const heldRow = rows.get(id);
    if (heldRow && heldRow.version > version) return false;

    const heldValues = heldRow?.version === version ? heldRow.values : {};
    rows.set(id, { values: { ...heldValues, ...values }, version });
    heldRows.value.set(table, rows);
    return true;
  };
  // A held value, with each pending prediction applied in issue order. A difference has nothing to move until a value
  // Is held, so it is dropped, while a set value stands even for a row the store does not hold yet
  const getDerived = (table: DerivedFieldsTableName, id: string): Partial<PostDerivedFields> | undefined => {
    const predictions = pendingPredictions.value
      .flatMap(({ predictions: pending }) => pending)
      .filter((prediction) => prediction.table === table && prediction.id === id);
    return predictions.reduce<Partial<PostDerivedFields> | undefined>(
      (values, prediction) => applyPrediction(values, prediction),
      heldRows.value.get(table)?.get(id)?.values,
    );
  };
  const predict = (token: object, predictions: DerivedPrediction[]) => {
    pendingPredictions.value = [...pendingPredictions.value, { predictions, token }];
  };
  const settle = (token: object) => {
    pendingPredictions.value = pendingPredictions.value.filter((pending) => pending.token !== token);
  };
  // The counts a read answers, held at their row's version. Reads are chunked at the cap, one chunk at a time, since
  // Chunks issued together would join one batch and one request again
  const refreshDerived = createBatchedRefresh(async (postIds: string[]) => {
    // Read where the read is sent, not where the store is made, so a store made outside a Nuxt app still holds values
    const { $trpc } = useNuxtApp();
    const reads = await settleAll(
      chunk(postIds, MAX_DERIVED_FIELDS_KEYS_PER_READ).map(
        (postIdsChunk) => () => $trpc.derived.readFields.query({ keys: postIdsChunk, table: "post_posts" }),
      ),
      1,
    );
    for (const { commentCount, id, likeCount, version } of reads.flat())
      arriveDerived("post_posts", id, version, { commentCount, likeCount });
  });
  // Sent with no caller waiting: the batched read logs its own failure and reads again
  const refreshDerivedInBackground = getSynchronizedFunction(refreshDerived);
  return { arriveDerived, getDerived, predict, refreshDerived, refreshDerivedInBackground, settle };
});
