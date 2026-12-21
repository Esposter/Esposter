import { getResultAsync, noop } from "@esposter/shared";

// Runs a store's read through getResultAsync and hands its result to onResult. A failure is logged here, the one place
// A store read logs one, and then handed to onError, the store's own bookkeeping for a failed read. checkLive says
// Whether the read still applies: a read that no longer does neither applies its result nor logs its failure
export const runLoggedRead = <TResult>(
  read: () => Promise<TResult>,
  onResult: (result: TResult) => void,
  { checkLive = () => true, onError = noop }: { checkLive?: () => boolean; onError?: () => void } = {},
): Promise<void> =>
  getResultAsync(read).match(
    (result) => {
      if (checkLive()) onResult(result);
    },
    (error) => {
      if (!checkLive()) return;
      console.error(error);
      onError();
    },
  );
