import { getResultAsync, noop } from "@esposter/shared";

// Runs a store's read through getResultAsync and hands its result to onResult. A failure is logged here, the one place a
// store read logs one, and then handed to onError, the store's own bookkeeping for a failed read. isLive says whether the
// read still applies: a read that no longer does neither applies its result nor logs its failure
export const runLoggedRead = <TResult>(
  read: () => Promise<TResult>,
  onResult: (result: TResult) => void,
  { isLive = () => true, onError = noop }: { isLive?: () => boolean; onError?: () => void } = {},
): Promise<void> =>
  getResultAsync(read).match(
    (result) => {
      if (isLive()) onResult(result);
    },
    (error) => {
      if (!isLive()) return;
      console.error(error);
      onError();
    },
  );
