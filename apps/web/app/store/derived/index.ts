import type { DerivedFieldsTableName } from "#shared/models/db/derived/ReadDerivedFieldsInput";
import type { PostCountsRow } from "#shared/models/db/post/PostCountsRow";
import type { DerivedFieldPrediction } from "#src/models/derived/DerivedFieldPrediction";
import type { HeldDerivedRow } from "#src/models/derived/HeldDerivedRow";
import type { PendingPredictions } from "#src/models/derived/PendingPredictions";
import type { PostDerivedFields } from "#src/models/derived/PostDerivedFields";

import { MAX_DERIVED_FIELDS_KEYS_PER_READ } from "#shared/models/db/derived/ReadDerivedFieldsInput";
import { applyPrediction } from "#src/services/derived/applyPrediction";
import { POST_DERIVED_TABLE } from "#src/services/derived/constants";
import { createBatchedRefresh } from "#src/services/shared/createBatchedRefresh";
import { chunk, getSynchronizedFunction, settleAll } from "@esposter/shared";

// The one owner of the values the server derives on rows, by table and row id. A value is held at its row's version,
// Since a derived value moves in the write that raises that version, and a read that answers at an older version does
// Not put a value back. Every display of a derived value reads through here, shown with the predictions of the writes
// Still pending, so a write is drawn at once and the server's answer settles it
export const useDerivedStore = defineStore("derived", () => {
  const heldRows = ref(new Map<DerivedFieldsTableName, Map<string, HeldDerivedRow>>());
  // Shallow, since a token is an identity the store matches and never reads into
  const pendingPredictions = shallowRef<PendingPredictions[]>([]);
  // Held at the row's version or a later one. An arrival overrides the values it names and keeps the rest: a count
  // Answer names the counts alone, and the inherited values a row is held with are set at its insert and never move
  const arriveDerived = (
    table: DerivedFieldsTableName,
    id: string,
    version: number,
    values: Partial<PostDerivedFields>,
  ): boolean => {
    const rows = heldRows.value.get(table) ?? new Map<string, HeldDerivedRow>();
    const heldRow = rows.get(id);
    if (heldRow && heldRow.version > version) return false;

    rows.set(id, { values: { ...heldRow?.values, ...values }, version });
    heldRows.value.set(table, rows);
    return true;
  };
  // A held value as the server last answered it, with no prediction applied
  const getHeldDerived = (table: DerivedFieldsTableName, id: string): HeldDerivedRow | undefined =>
    heldRows.value.get(table)?.get(id);
  // The counts a read or a write answer carries, each held at its own version
  const arriveCounts = (counts: PostCountsRow[]) => {
    for (const { commentCount, id, likeCount, version } of counts)
      arriveDerived(POST_DERIVED_TABLE, id, version, { commentCount, likeCount });
  };
  // A held value, with each pending prediction applied in issue order. A difference has nothing to move until a value
  // Is held, so it is dropped, while a set value stands even for a row the store does not hold yet
  const getDerived = (table: DerivedFieldsTableName, id: string): Partial<PostDerivedFields> | undefined => {
    const predictions = pendingPredictions.value
      .flatMap(({ predictions: pending }) => pending)
      .filter((prediction) => prediction.table === table && prediction.id === id);
    return predictions.reduce<Partial<PostDerivedFields> | undefined>(
      (values, prediction) => applyPrediction(values, prediction),
      getHeldDerived(table, id)?.values,
    );
  };
  const checkIsCountPending = ({ id }: PostCountsRow) =>
    pendingPredictions.value.some(({ predictions }) =>
      predictions.some((prediction) => prediction.table === POST_DERIVED_TABLE && prediction.id === id),
    );
  // A read is answered on the server's side of every write already kept there, so a prediction still pending on its row
  // Would count such a write twice. The answer waits, and lands as the row's last pending prediction settles. It is no
  // State, since nothing draws from it until it lands
  let deferredCounts: PostCountsRow[] = [];
  const landDeferredCounts = () => {
    const readyCounts = deferredCounts.filter((count) => !checkIsCountPending(count));
    deferredCounts = deferredCounts.filter((count) => checkIsCountPending(count));
    arriveCounts(readyCounts);
  };
  const arriveReadCounts = (counts: PostCountsRow[]) => {
    deferredCounts = [...deferredCounts, ...counts];
    landDeferredCounts();
  };
  const predict = (token: object, predictions: DerivedFieldPrediction[]) => {
    pendingPredictions.value = [...pendingPredictions.value, { predictions, token }];
  };
  const settle = (token: object) => {
    pendingPredictions.value = pendingPredictions.value.filter((pending) => pending.token !== token);
    landDeferredCounts();
  };
  // The counts a read answers, held at their row's version. Reads are chunked at the cap, one chunk at a time, since
  // Chunks issued together would join one batch and one request again
  const refreshDerived = createBatchedRefresh(async (postIds: string[]) => {
    // Read where the read is sent, not where the store is made, so a store made outside a Nuxt app still holds values
    const { $trpc } = useNuxtApp();
    const reads = await settleAll(
      chunk(postIds, MAX_DERIVED_FIELDS_KEYS_PER_READ).map(
        (postIdsChunk) => () => $trpc.derived.readFields.query({ keys: postIdsChunk, table: POST_DERIVED_TABLE }),
      ),
      1,
    );
    arriveReadCounts(reads.flat());
  });
  // Sent with no caller waiting: the batched read logs its own failure and reads again
  const refreshDerivedInBackground = getSynchronizedFunction(refreshDerived);
  // A write's answer carries the counts its batch left, which arrive at their versions, and each count it touched is
  // Read again, since another viewer's change may have moved it too
  const takeCounts = (postCounts: PostCountsRow[]) => {
    arriveCounts(postCounts);
    refreshDerivedInBackground(postCounts.map(({ id }) => id));
  };
  return { arriveDerived, getDerived, getHeldDerived, predict, refreshDerivedInBackground, settle, takeCounts };
});
