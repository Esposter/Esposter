/* oxlint-disable no-restricted-properties -- runtime: the offline save is read and written past the page's watchers */
import type { GenshinSave } from "genshin-world/save";

import { AwaitedReason } from "#src/models/shared/AwaitedReason";
import { MutationStatus } from "#src/models/shared/MutationStatus";
import { clearGuestSave } from "#src/services/genshin/clearGuestSave";
import { START_GENSHIN_MUTATION_KEY } from "#src/services/genshin/constants";
import { genshinLocalSave } from "#src/services/genshin/genshinLocalSave";
import { getGenshinStartRetryDelayMs } from "#src/services/genshin/getGenshinStartRetryDelayMs";
import { readGuestSave } from "#src/services/genshin/readGuestSave";
import { AUTOSAVE_INTERVAL_MS } from "#src/services/shared/constants";
import { createSingleFlight } from "#src/services/shared/createSingleFlight";
import { LocalStorageKey } from "#src/services/shared/LocalStorageKey";
import { parseJsonWithSchema } from "#src/services/shared/parseJsonWithSchema";
import { checkIsTRPCConflict } from "#src/services/trpc/checkIsTRPCConflict";
import { useAlertStore } from "#src/store/alert";
import { useConnectionStore } from "#src/store/realtime/connection";
import { checkIsServer, getResult, getSynchronizedFunction, InvalidOperationError, Operation } from "@esposter/shared";
import {
  createStartingGenshinSave,
  EMPTY_GENSHIN_SAVE,
  genshinSaveSchema,
  mergeGenshinSave,
  readResinParam,
} from "genshin-world/save";
import { v7 } from "uuid";
import { z } from "zod";

// Let the reloaded page claim the lease directly so it can adopt the last holder's journal.
const takeBack = () => {
  window.location.reload();
};
// The save the Genshin page plays, loaded before the world is made. Signed in, it is the account's blob under the lease
// The start took, and the page waits on its loading screen until that start takes; signed out, it is this browser's
// Copy. A change is saved on the clock's autosave cadence, at once after a grant, and when the page is left. The
// Server's clock Is kept as an offset, which the world reads its timers by
export const useGenshinSave = async () => {
  const { $trpc } = useNuxtApp();
  const { checkIsPending, executeMutation } = useMutation();
  const alertStore = useAlertStore();
  const { createAlert } = alertStore;
  const saveToLocalStorage = useSaveToLocalStorage();
  // The account's load is a run of this scope, so leaving the page aborts a start still being retried
  const runScope = useRunScope();
  const initialSave = shallowRef<GenshinSave>(EMPTY_GENSHIN_SAVE);
  const gameDataBaseUrl = useRuntimeConfig().public.hostedAssets.baseUrl;
  const isReplaced = ref(false);
  const isSaveLoaded = ref(false);
  const isStartRetrying = ref(false);
  const serverClockOffsetMs = ref(0);
  // The account whose save the page plays, empty while it plays the browser's
  let accountUserId = "";
  // The lease this page holds, empty while the page plays the browser's save, and the ETag of the blob as the last
  // Start Or save acknowledged it, which the next save is conditioned on
  let sessionId = "";
  let etag: string | undefined;
  // The journals the browser held as the last start was sent. A session journals only once its own start has answered,
  // So each of these sessions held the lease before this page did, and a session that takes it after is never here
  let earlierJournalKeys: string[] = [];
  let adoptedJournalKey: string | undefined;
  // An upload can fail and be acknowledged by a later autosave.
  let pendingGuestJson: string | undefined;
  const acknowledgeGuestSave = () => {
    if (!pendingGuestJson) return;
    clearGuestSave(pendingGuestJson);
    pendingGuestJson = undefined;
  };
  // The save the page holds, and the JSON of the save the account or the browser last stored, so an unchanged save is
  // Never sent again. This is not `useSave`'s skip: its baseline is the state it was handed, while this one is the
  // Account's save as the start read it, which the journal and the lease's ETag are kept against, sent through a single
  // Flight
  let latestSave: GenshinSave = EMPTY_GENSHIN_SAVE;
  let persistedJson: string | undefined;
  // Resolves the wait between two start attempts early, when the page's retry asks for it
  let retryStartNow: (() => void) | undefined;
  // The server's now is read between the call's send and its answer, so the offset is taken from their midpoint
  const setServerClockOffset = (serverNow: string, sentAt: number, receivedAt: number) => {
    serverClockOffsetMs.value = Math.round(
      Temporal.Instant.from(serverNow).epochMilliseconds - (sentAt + receivedAt) / 2,
    );
  };
  const startLease = async (startSessionId: string) => {
    earlierJournalKeys = readJournalKeys();
    const sentAt = Date.now();
    const outcome = await executeMutation(() => $trpc.genshin.startGenshin.mutate({ sessionId: startSessionId }), {
      // The session, its etag and the clock are the server's, and the page holds its loading screen until the start
      // Takes
      awaitedBecause: AwaitedReason.ServerIssuedValue,
      key: START_GENSHIN_MUTATION_KEY,
    });
    if (outcome.status === MutationStatus.Failed) console.error(outcome.error);
    if (outcome.status !== MutationStatus.Succeeded) return undefined;

    setServerClockOffset(outcome.result.serverNow, sentAt, Date.now());
    sessionId = outcome.result.sessionId;
    etag = outcome.result.etag;
    return outcome.result;
  };
  // The timer, Retry button and page teardown all end the same wait. Release the other two on every attempt.
  const waitForStartRetry = (delayMs: number, signal: AbortSignal) => {
    const { promise, resolve } = Promise.withResolvers<void>();
    const finishWait = () => {
      window.clearTimeout(timeoutId);
      signal.removeEventListener("abort", finishWait);
      retryStartNow = undefined;
      resolve();
    };
    const timeoutId = window.setTimeout(finishWait, delayMs);
    retryStartNow = finishWait;
    signal.addEventListener("abort", finishWait);
    return promise;
  };
  // Every attempt sends the page's one session id, so an attempt whose write landed and whose response was lost is
  // Retried as the same start, which the server answers without taking the lease again.
  // The wait between attempts is its backoff
  // oxlint-disable sequential-loops/no-await-in-loop -- Retry: each attempt runs only because the one before it failed
  const startUntilStarted = async (startSessionId: string, signal: AbortSignal) => {
    for (let attempt = 0; ; attempt++) {
      if (signal.aborted) return undefined;

      const start = await startLease(startSessionId);
      if (signal.aborted) return undefined;
      if (start) {
        isStartRetrying.value = false;
        return start;
      }

      isStartRetrying.value = true;
      const genshinStartRetryDelayMs = getGenshinStartRetryDelayMs(attempt);
      await waitForStartRetry(genshinStartRetryDelayMs, signal);
    }
  };
  // oxlint-enable sequential-loops/no-await-in-loop
  const retryStart = () => {
    retryStartNow?.();
  };
  // The journal holds the save the account has not acknowledged, and is cleared once it has. A page can be closed the
  // Moment it is hidden, so the journal is written at once rather than sent, and the next start adopts it only when it
  // Replaced the session that wrote it. Each save is journaled before it is sent, so the journal is never older than a
  // Save the account may hold. Its key is this session's own, so a page that lost the lease can never write over or
  // Clear the journal of the page holding it
  const updateJournal = (save?: GenshinSave) => {
    getResult(() => {
      const storage = window.localStorage;
      const journalKey = LocalStorageKey.GenshinPending(accountUserId, sessionId);
      if (save) storage.setItem(journalKey, JSON.stringify(save));
      else storage.removeItem(journalKey);
      // A failed write leaves the adopted copy in place until a later write or the account's acknowledgement.
      if (adoptedJournalKey) {
        storage.removeItem(adoptedJournalKey);
        adoptedJournalKey = undefined;
      }
    }).orTee(console.error);
  };
  const readJournalKeys = () =>
    getResult(() => {
      const journalKeyPrefix = LocalStorageKey.GenshinPending(accountUserId, "");
      return Object.keys(window.localStorage).filter((key) => key.startsWith(journalKeyPrefix));
    })
      .orTee(console.error)
      .unwrapOr([]);
  const syncJournal = () => {
    if (!sessionId || !isSaveLoaded.value || isReplaced.value) return;

    updateJournal(JSON.stringify(latestSave) === persistedJson ? undefined : latestSave);
  };
  // One save at a time: a save requested while one is in flight is sent once after it settles, carrying the newest save
  // And the ETag that save acknowledged, so the page never sends a save over one it has not heard back about
  const sendSave = async () => {
    const save = latestSave;
    const saveJson = JSON.stringify(save);
    if (!isSaveLoaded.value || isReplaced.value) return;
    if (saveJson === persistedJson) {
      acknowledgeGuestSave();
      return;
    }
    if (!sessionId) {
      if (saveToLocalStorage(genshinLocalSave.key, genshinLocalSave.schema, save)) persistedJson = saveJson;
      return;
    }
    // A save the schema refuses is not sent and is never marked saved: it is logged and shown, and is sent again only
    // Once it changes
    const parsedResult = genshinSaveSchema.safeParse(save);
    if (!parsedResult.success) {
      console.error(parsedResult.error);
      createAlert(z.prettifyError(parsedResult.error), "error");
      return;
    }
    if (etag === undefined) {
      const missingEtagError = new InvalidOperationError(
        Operation.Update,
        "genshin save",
        "the blob was acknowledged without an ETag",
      );
      console.error(missingEtagError);
      return;
    }

    const currentEtag = etag;
    const currentSessionId = sessionId;
    const sentAt = Date.now();
    // The write may land even if the reply is lost. An undo to the previous value must also be journaled and sent.
    persistedJson = undefined;
    updateJournal(save);
    const outcome = await executeMutation(
      () =>
        $trpc.genshin.saveGenshin.mutate({ etag: currentEtag, save: parsedResult.data, sessionId: currentSessionId }),
      {
        // The etag this save answers is the one the next save is conditioned on, and the single flight holds that next
        // Save until it arrives, so the answer is awaited
        awaitedBecause: AwaitedReason.ServerIssuedValue,
        key: "saveGenshin",
      },
    );
    if (outcome.status === MutationStatus.Succeeded) {
      persistedJson = saveJson;
      acknowledgeGuestSave();
      etag = outcome.result.etag;
      setServerClockOffset(outcome.result.serverNow, sentAt, Date.now());
    }
    // A write the server refuses as another session's is the lease lost, so the page is replaced. Any other failure
    // Stays unsaved and is sent again by the next save
    else if (outcome.status === MutationStatus.Failed && checkIsTRPCConflict(outcome.error)) isReplaced.value = true;
    else if (outcome.status === MutationStatus.Failed) console.error(outcome.error);
    syncJournal();
  };
  const persist = createSingleFlight(sendSave);
  const persistInBackground = getSynchronizedFunction(persist);
  // Signed out, the page plays the browser's save. Signed in, the account's save is loaded, and a guest save the
  // Browser Holds is uploaded when the account has none, or merged into the account's when it has one A guest with no
  // Save of their own starts as a new player, whose Original Resin is the game's cap as its record gives it
  const readLocalSave = async () => {
    initialSave.value = readGuestSave()?.save ?? createStartingGenshinSave(await readResinParam(gameDataBaseUrl));
    latestSave = initialSave.value;
    persistedJson = JSON.stringify(latestSave);
    isSaveLoaded.value = true;
  };
  const loadAccountSave = () =>
    runScope.run(
      (signal) => startUntilStarted(v7(), signal),
      async (start) => {
        if (!start) return;
        const guest = readGuestSave();
        const previousJournalKey =
          start.previousSessionId && LocalStorageKey.GenshinPending(accountUserId, start.previousSessionId);
        // Read at the start's answer because another window could have written during the request.
        const journalJson = previousJournalKey
          ? getResult(() => window.localStorage.getItem(previousJournalKey))
              .orTee(console.error)
              .unwrapOr(null)
          : null;
        const baseSave = (journalJson && parseJsonWithSchema(journalJson, genshinSaveSchema)) || start.save;
        // Two valid saves can exceed a collection limit together. Only an accepted import can be acknowledged.
        let loadedSave = baseSave;
        if (guest) {
          const merged = start.isNew ? undefined : genshinSaveSchema.safeParse(mergeGenshinSave(baseSave, guest.save));
          if (merged && !merged.success) {
            console.error(merged.error);
            createAlert(
              "Could not combine your saves. Your account save is open and your guest save is still in this browser.",
              "error",
            );
          } else {
            loadedSave = merged?.data ?? guest.save;
            pendingGuestJson = guest.json;
          }
        }
        initialSave.value = loadedSave;
        latestSave = loadedSave;
        persistedJson = JSON.stringify(start.save);
        isSaveLoaded.value = true;
        if (journalJson !== null) adoptedJournalKey = previousJournalKey;
        // Free space from older sessions before trying to copy the previous session's journal.
        getResult(() => {
          for (const key of earlierJournalKeys) if (key !== previousJournalKey) window.localStorage.removeItem(key);
        }).orTee(console.error);
        earlierJournalKeys = [];
        await persist();
        syncJournal();
      },
    );
  // The account's save loads in the background, so the page is not held in setup while a start is retried. Its loading
  // Screen waits on isSaveLoaded, and a failed start on isStartRetrying. The account is the one useReadData's session
  // Names, since the client's own session is still pending on a direct load
  const readAccountSave = (userId: string) => {
    if (checkIsServer() || accountUserId) return;

    accountUserId = userId;
    getSynchronizedFunction(loadAccountSave)();
  };
  if (!checkIsServer()) {
    // A session another sign-in replaced hears it on the person's user socket, which carries the replacing
    // Session's id to every tab of the person. One that does not hear it is refused by its next save instead
    const connectionStore = useConnectionStore();
    const { onUserEvent } = connectionStore;
    const unregisterReplaceSession = onUserEvent("replaceSession", ({ sessionId: replacingSessionId }) => {
      if (sessionId && replacingSessionId !== sessionId) isReplaced.value = true;
    });
    onScopeDispose(unregisterReplaceSession);
    // Leaving the page, in the app or out of it, writes the journal at once and sends the save. The journal is what
    // Survives a page closed before the send lands
    const leave = () => {
      syncJournal();
      persistInBackground();
    };
    onScopeDispose(() => {
      leave();
    });
    useWorkerInterval(() => {
      persistInBackground();
    }, AUTOSAVE_INTERVAL_MS);
    useEventListener(
      () => window.document,
      "visibilitychange",
      () => {
        if (window.document.visibilityState === "hidden") leave();
      },
    );
    useEventListener(
      () => window,
      "pagehide",
      () => {
        leave();
      },
    );
  }

  await useReadData(readLocalSave, readAccountSave);
  // The world's save is its whole state, kept as the latest for the next save to send
  const onWorldSave = (save: GenshinSave) => {
    latestSave = save;
  };

  return {
    initialSave,
    isReplaced,
    isSaveLoaded,
    isStartPending: computed(() => checkIsPending(START_GENSHIN_MUTATION_KEY)),
    isStartRetrying,
    onWorldGrant: persist,
    onWorldSave,
    retryStart,
    serverClockOffsetMs,
    takeBack,
  };
};
