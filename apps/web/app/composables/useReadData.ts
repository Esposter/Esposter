import type { Promisable } from "type-fest";

import { createErrorAlert } from "#src/services/trpc/createErrorAlert";
import { getResultAsync, noop } from "@esposter/shared";

// Both the watch and onMounted alert a failed read through this one chain
const readAlerted = (read: () => Promisable<void>) => getResultAsync(async () => read()).match(noop, createErrorAlert);
// The signed-in reader is handed the account's id from the session read here, so it never reads a session of its own
export const useReadData = async (
  unauthedReader: () => Promisable<void>,
  authedReader: (accountUserId: string) => Promisable<void>,
) => {
  // https://antfu.me/posts/async-with-composition-api
  // Both are taken before the await, which leaves no active scope and no frame to register a hook in behind it
  const scope = getCurrentScope();
  const isMounted = useIsMounted();
  const { data: session } = await useAuthSession();
  scope?.run(() => {
    // The watch runs after the await above, so Vue has no component to hand a failed read to, and it is alerted here
    // Instead. It is made inside the captured scope, which stops it with its owner
    watch(
      () => session.value,
      (newSessionData) =>
        readAlerted(async () => {
          if (newSessionData) await authedReader(newSessionData.user.id);
          else await unauthedReader();
        }),
    );
    // Unauthenticated means reading data from local storage, which must happen onMounted
    if (!session.value)
      watchImmediate(
        isMounted,
        async (newIsMounted) => {
          if (newIsMounted) await readAlerted(unauthedReader);
        },
        { flush: "sync" },
      );
  });

  if (session.value) await authedReader(session.value.user.id);
};
