/* oxlint-disable sequential-loops/no-await-in-loop -- Bounded concurrency: each lane reads the shared async iterable
   one item at a time, and takes its next only once its call settles */
import { getResultAsync, noop } from "@esposter/shared";

// Runs `callback` over `items` with at most `concurrency` calls in flight. Each lane takes the next item from one
// Cursor only once its own call has settled, so the calls in flight are bounded and a listing is streamed rather than
// Collected. A failure stops the items not yet started; the call rejects with the first one only once every call in
// Flight has settled. The registry readers share this bound rather than each keeping a pool
export const forEachConcurrently = async <T>(
  items: AsyncIterable<T> | Iterable<T>,
  concurrency: number,
  callback: (item: T) => Promise<void>,
): Promise<void> => {
  const cursor = (async function* () {
    yield* items;
  })();
  const failures: Error[] = [];
  const runLane = async (): Promise<void> => {
    for (let next = await cursor.next(); !next.done && failures.length === 0; next = await cursor.next()) {
      const { value } = next;
      await getResultAsync(() => callback(value)).match(noop, (error) => {
        failures.push(error);
      });
    }
  };
  // A lane's own failure, the listing's, is recorded beside the calls' in the order it happened, so the first wins
  await Promise.all(
    Array.from({ length: concurrency }, () =>
      getResultAsync(runLane).match(noop, (error) => {
        failures.push(error);
      }),
    ),
  );
  const [failure] = failures;
  if (failure) throw failure;
};
