import { withFinalizerAsync } from "#src/services/error/withFinalizerAsync";

// Every in-flight fire-and-forget, so callers that need completion (tests, shutdown) can await
// A deterministic drain instead of polling for observable side effects
const pendingPromises = new Set<Promise<unknown>>();
// Adapts an async function to a third-party sync callback slot that cannot be widened to `Promisable<void>`.
// The sole sanctioned fire-and-forget in the codebase — `no-void` is an error everywhere else, so every
// Other fire-and-forget goes through here instead of hand-rolling its own suppression.
export const getSynchronizedFunction =
  <TArgs extends unknown[]>(asyncFunction: (...args: TArgs) => Promise<unknown>): ((...args: TArgs) => void) =>
  (...args: TArgs) => {
    const promise = withFinalizerAsync(
      () => asyncFunction(...args),
      () => {
        pendingPromises.delete(promise);
      },
    );
    pendingPromises.add(promise);
  };
// A function can start another before it settles, so the drain runs until none is left rather than over a snapshot
export const waitForSynchronizedFunctions = async (): Promise<void> => {
  while (pendingPromises.size > 0)
    /* oxlint-disable-next-line sequential-loops/no-await-in-loop -- Each step reads the last: what the pass before
       started */
    await Promise.allSettled(pendingPromises);
};
