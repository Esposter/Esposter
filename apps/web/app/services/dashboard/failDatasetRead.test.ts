import type { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";

import { TEST_TRPC_ERROR } from "#src/services/trpc/constants.test";
import { describe } from "vitest";

// The read is answered with the error, and the promise returned settles once that answer has been sent
export const failDatasetRead = (trpcMsw: ReturnType<typeof setupMswTrpc>["trpcMsw"]) => {
  const { promise: readAnswered, resolve: onReadAnswered } = Promise.withResolvers<void>();
  trpcMsw.dataset.readDataset.query(() => {
    onReadAnswered();
    throw TEST_TRPC_ERROR;
  });
  return readAnswered;
};

describe.todo("failDatasetRead");
