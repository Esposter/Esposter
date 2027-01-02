// Run in registration order once the prerequisite arrives. Open the queue before invoking callbacks
// So a callback that dispatches another event gets the same synchronous behaviour as a later caller.
export const createReadyQueue = () => {
  let pending: (() => void)[] | undefined = [];
  const onReady = (run: () => void) => {
    if (pending) pending.push(run);
    else run();
  };
  const markReady = () => {
    const batch = pending;
    pending = undefined;
    for (const run of batch ?? []) run();
  };
  const reset = () => {
    pending = [];
  };
  return { markReady, onReady, reset };
};
