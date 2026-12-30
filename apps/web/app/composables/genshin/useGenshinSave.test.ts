// @vitest-environment nuxt
import type { StartGenshinResult } from "#server/services/genshin/startGenshin";
import type { VueWrapper } from "@vue/test-utils";
import type { GenshinSave } from "genshin-world/save";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import { useGenshinSave } from "#src/composables/genshin/useGenshinSave";
import GenshinPage from "#src/pages/genshin.vue";
import { useSession } from "#src/services/auth/useSession.test";
import { LocalStorageKey } from "#src/services/shared/LocalStorageKey";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { noop, waitForSynchronizedFunctions } from "@esposter/shared";
import { mockComponent, mountSuspended } from "@nuxt/test-utils/runtime";
import { TRPCError } from "@trpc/server";
import { flushPromises } from "@vue/test-utils";
import { EMPTY_GENSHIN_SAVE, MAX_UNLOCKED_LANDMARK_COUNT } from "genshin-world/save";
import { v7 } from "uuid";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

// The autosave runs on the timer worker, which the test environment has no equivalent for, so its stand-in runs the
// Same intervals on window's timers
vi.mock(import("#src/services/shared/getWorkerTimers"), async () => ({
  getWorkerTimers: (await import("#src/services/shared/getWorkerTimersStandIn.test")).getWorkerTimersStandIn,
}));

// Observe the route's player lifetime without loading the renderer.
const mountPlayer = vi.hoisted(() => vi.fn<() => void>());
mockComponent("Genshin", {
  setup() {
    mountPlayer();
    return () => h("div");
  },
});

describe(useGenshinSave, () => {
  const { trpcMsw } = setupMswTrpc();
  const userId = v7();
  const session = ref<{ user: { id: string } } | null>(null);
  const sessionId = v7();
  const etag = "etag";
  const journalSave: GenshinSave = { ...EMPTY_GENSHIN_SAVE, adventureExp: 1 };
  let wrapper: undefined | VueWrapper;
  const startResult = (overrides: Partial<StartGenshinResult> = {}): StartGenshinResult => ({
    etag,
    isNew: true,
    save: EMPTY_GENSHIN_SAVE,
    serverNow: new Date(0).toISOString(),
    sessionId,
    ...overrides,
  });
  const saveResult = () => ({ etag, serverNow: new Date(0).toISOString() });
  const mountGenshinSave = async () => {
    const { promise, resolve } = Promise.withResolvers<ReturnType<typeof useGenshinSave>>();
    wrapper = await mountSuspended(
      defineComponent(() => {
        resolve(useGenshinSave());
        return () => h("div");
      }),
    );
    return promise;
  };

  beforeEach(() => {
    session.value = { user: { id: userId } };
    useSession.mockImplementation((fetcher?: unknown) =>
      fetcher ? { data: session } : computed(() => ({ data: session.value })),
    );
  });

  afterEach(() => {
    wrapper?.unmount();
    wrapper = undefined;
    mountPlayer.mockReset();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  test("leaving as a guest stores the last change before teardown returns", async () => {
    expect.hasAssertions();

    session.value = null;
    localStorage.setItem(LocalStorageKey.GenshinSave, JSON.stringify(EMPTY_GENSHIN_SAVE));
    const page = await mountGenshinSave();
    await until(page.isSaveLoaded).toBe(true);
    const save = { ...page.initialSave.value, adventureExp: 1 };
    page.onWorldSave(save);
    wrapper?.unmount();
    wrapper = undefined;

    expect(localStorage.getItem(LocalStorageKey.GenshinSave)).toBe(JSON.stringify(save));
  });

  test("the page starts a fresh save scope only when the player changes", async () => {
    expect.hasAssertions();

    // On a direct load the server already knows the account while the browser client is still pending.
    useSession.mockImplementation((fetcher?: unknown) =>
      fetcher ? { data: session } : ref({ data: null, isPending: true }),
    );
    const owners: string[] = [];
    mountPlayer.mockImplementation(() => {
      owners.push(session.value?.user.id ?? "");
    });
    wrapper = await mountSuspendedInHost(GenshinPage, { global: { stubs: { NuxtLayout: { template: "<slot />" } } } });
    await flushPromises();
    const otherUserId = v7();
    session.value = { user: { id: userId } };
    await nextTick();
    session.value = { user: { id: otherUserId } };
    await nextTick();
    session.value = null;
    await nextTick();
    session.value = { user: { id: userId } };
    await nextTick();

    expect(owners).toStrictEqual([userId, otherUserId, "", userId]);
  });

  test("switching accounts journals the outgoing save without sending it as the next player", async () => {
    expect.hasAssertions();

    trpcMsw.genshin.startGenshin.mutation(() => startResult());
    const upload = vi.fn<typeof saveResult>(saveResult);
    trpcMsw.genshin.saveGenshin.mutation(upload);
    const page = await mountGenshinSave();
    await until(page.isSaveLoaded).toBe(true);
    await flushPromises();
    page.onWorldSave(journalSave);
    session.value = { user: { id: v7() } };
    wrapper?.unmount();
    wrapper = undefined;
    await waitForSynchronizedFunctions();

    expect(upload).not.toHaveBeenCalled();
    expect(localStorage.getItem(LocalStorageKey.GenshinPending(userId, sessionId))).toBe(JSON.stringify(journalSave));
  });

  // A start whose response was lost is retried as the same start, so the server answers the attempt it already took
  test("retries a failed start under the page's one session id", async () => {
    expect.hasAssertions();

    const startSessionIds: string[] = [];
    trpcMsw.genshin.startGenshin.mutation(({ input }) => {
      startSessionIds.push(input.sessionId);
      if (startSessionIds.length === 1) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      return startResult();
    });
    const genshinSave = await mountGenshinSave();
    await until(genshinSave.isStartRetrying).toBe(true);
    genshinSave.retryStart();
    await until(genshinSave.isSaveLoaded).toBe(true);
    const [firstSessionId, retriedSessionId] = startSessionIds;

    expect(startSessionIds).toHaveLength(2);
    expect(retriedSessionId).toBe(firstSessionId);
  });

  test("leaving during a pending start prevents a late failure from scheduling a retry", async () => {
    expect.hasAssertions();

    const sent = Promise.withResolvers<void>();
    const reply = Promise.withResolvers<void>();
    trpcMsw.genshin.startGenshin.mutation(async () => {
      sent.resolve();
      await reply.promise;
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
    });
    const page = await mountGenshinSave();
    await sent.promise;
    wrapper?.unmount();
    wrapper = undefined;
    reply.resolve();
    await flushPromises();

    expect(page.isStartRetrying.value).toBe(false);
  });

  test("sign-in imports the guest save present when the start answers", async () => {
    expect.hasAssertions();

    localStorage.setItem(LocalStorageKey.GenshinSave, JSON.stringify(EMPTY_GENSHIN_SAVE));
    trpcMsw.genshin.startGenshin.mutation(() => {
      localStorage.setItem(LocalStorageKey.GenshinSave, JSON.stringify(journalSave));
      return startResult();
    });
    trpcMsw.genshin.saveGenshin.mutation(() => saveResult());
    const page = await mountGenshinSave();
    await until(page.isSaveLoaded).toBe(true);
    await page.onWorldGrant();

    expect(page.initialSave.value).toStrictEqual(journalSave);
    expect(localStorage.getItem(LocalStorageKey.GenshinSave)).toBeNull();
  });

  test("an oversized merge leaves the account playable and the guest copy recoverable after another save", async () => {
    expect.hasAssertions();

    // Each set fills the landmark limit on its own, so the two sets together exceed it
    const landmarks = Array.from({ length: MAX_UNLOCKED_LANDMARK_COUNT }, (_value, index) => String(index));
    const account = { ...EMPTY_GENSHIN_SAVE, unlockedLandmarks: landmarks };
    const guestJson = JSON.stringify({ ...journalSave, unlockedLandmarks: landmarks.map((id) => `guest-${id}`) });
    localStorage.setItem(LocalStorageKey.GenshinSave, guestJson);
    trpcMsw.genshin.startGenshin.mutation(() => startResult({ isNew: false, save: account }));
    const uploads: GenshinSave[] = [];
    trpcMsw.genshin.saveGenshin.mutation(({ input }) => {
      uploads.push(input.save);
      return saveResult();
    });
    const page = await mountGenshinSave();
    await until(page.isSaveLoaded).toBe(true);
    await flushPromises();
    const newAccount = { ...account, adventureExp: 2 };
    page.onWorldSave(newAccount);
    await page.onWorldGrant();

    expect(page.initialSave.value).toStrictEqual(account);
    expect(uploads).toStrictEqual([newAccount]);
    expect(localStorage.getItem(LocalStorageKey.GenshinSave)).toBe(guestJson);
  });

  test("an upload acknowledgement leaves a newer guest save in the browser", async () => {
    expect.hasAssertions();

    const newer = JSON.stringify({ ...journalSave, adventureExp: 2 });
    localStorage.setItem(LocalStorageKey.GenshinSave, JSON.stringify(journalSave));
    trpcMsw.genshin.startGenshin.mutation(() => startResult());
    trpcMsw.genshin.saveGenshin.mutation(() => {
      localStorage.setItem(LocalStorageKey.GenshinSave, newer);
      return saveResult();
    });
    const page = await mountGenshinSave();
    await until(page.isSaveLoaded).toBe(true);
    await flushPromises();

    expect(localStorage.getItem(LocalStorageKey.GenshinSave)).toBe(newer);
  });

  test.each([false, true])(
    "a guest upload retry reuses a written journal (first write refused %s)",
    async (isFirstWriteRefused) => {
      expect.hasAssertions();

      const guestJson = JSON.stringify(journalSave);
      localStorage.setItem(LocalStorageKey.GenshinSave, guestJson);
      const key = LocalStorageKey.GenshinPending(userId, sessionId);
      const setItem = vi.spyOn(localStorage, "setItem");
      trpcMsw.genshin.startGenshin.mutation(() => {
        if (isFirstWriteRefused)
          setItem.mockImplementationOnce(() => {
            throw new DOMException("full", "QuotaExceededError");
          });
        return startResult();
      });
      let attempts = 0;
      trpcMsw.genshin.saveGenshin.mutation(() => {
        if (++attempts === 1) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        return saveResult();
      });
      const page = await mountGenshinSave();
      await until(page.isSaveLoaded).toBe(true);
      await flushPromises();

      expect(localStorage.getItem(LocalStorageKey.GenshinSave)).toBe(guestJson);
      expect(localStorage.getItem(key)).toBe(JSON.stringify(page.initialSave.value));

      await page.onWorldGrant();

      expect(setItem.mock.calls.filter(([storageKey]) => storageKey === key)).toHaveLength(isFirstWriteRefused ? 2 : 1);
      expect(localStorage.getItem(key)).toBeNull();
      expect(localStorage.getItem(LocalStorageKey.GenshinSave)).toBeNull();
    },
  );

  test("taking back reloads without claiming an intermediate session", async () => {
    expect.hasAssertions();

    const reload = vi.spyOn(window.location, "reload").mockImplementation(noop);
    const start = vi.fn<() => StartGenshinResult>(() => startResult());
    trpcMsw.genshin.startGenshin.mutation(start);
    const page = await mountGenshinSave();
    await until(page.isSaveLoaded).toBe(true);
    page.isReplaced.value = true;
    page.takeBack();
    await flushPromises();

    expect(reload).toHaveBeenCalledExactlyOnceWith();
    expect(start).toHaveBeenCalledTimes(1);
  });

  test("a full browser keeps the last recovery copy while the server save is pending", async () => {
    expect.hasAssertions();

    const previousSessionId = v7();
    const previousKey = LocalStorageKey.GenshinPending(userId, previousSessionId);
    const journalJson = JSON.stringify(journalSave);
    localStorage.setItem(previousKey, journalJson);
    const sent = Promise.withResolvers<void>();
    const reply = Promise.withResolvers<void>();
    trpcMsw.genshin.startGenshin.mutation(() => {
      vi.spyOn(localStorage, "setItem").mockImplementationOnce(() => {
        throw new DOMException("full", "QuotaExceededError");
      });
      return startResult({ isNew: false, previousSessionId });
    });
    trpcMsw.genshin.saveGenshin.mutation(async () => {
      sent.resolve();
      await reply.promise;
      return saveResult();
    });
    const page = await mountGenshinSave();
    await sent.promise;
    const pendingCopy = localStorage.getItem(previousKey);
    reply.resolve();
    await flushPromises();

    expect(page.initialSave.value).toStrictEqual(journalSave);
    expect(pendingCopy).toBe(journalJson);
    expect(localStorage.getItem(previousKey)).toBeNull();
  });

  // Another window of the browser can write the journal while this page's start is in flight, and the journal it wrote
  // Is the one the start adopts
  test("adopts the journal as the browser holds it when the start answers, not as the page first read it", async () => {
    expect.hasAssertions();

    const previousSessionId = v7();
    trpcMsw.genshin.startGenshin.mutation(() => {
      localStorage.setItem(LocalStorageKey.GenshinPending(userId, previousSessionId), JSON.stringify(journalSave));
      return startResult({ isNew: false, previousSessionId });
    });
    const { promise: saveSent, resolve: resolveSaveSent } = Promise.withResolvers<void>();
    trpcMsw.genshin.saveGenshin.mutation(() => {
      resolveSaveSent();
      return saveResult();
    });
    const genshinSave = await mountGenshinSave();
    await until(genshinSave.isSaveLoaded).toBe(true);
    await saveSent;

    expect(genshinSave.initialSave.value).toStrictEqual(journalSave);
  });

  // A browser that blocks its storage throws on the journal's read, which reads as no journal, so the save still loads
  test("loads the account's save though the browser blocks reading its journal", async () => {
    expect.hasAssertions();

    const previousSessionId = v7();
    const previousKey = LocalStorageKey.GenshinPending(userId, previousSessionId);
    const journalJson = JSON.stringify(journalSave);
    localStorage.setItem(previousKey, journalJson);
    const getItem = localStorage.getItem.bind(localStorage);
    const getItemSpy = vi.spyOn(localStorage, "getItem").mockImplementation((key) => {
      if (key === previousKey) throw new DOMException("blocked");
      return getItem(key);
    });
    trpcMsw.genshin.startGenshin.mutation(() => startResult({ isNew: false, previousSessionId }));
    const genshinSave = await mountGenshinSave();
    await until(genshinSave.isSaveLoaded).toBe(true);
    getItemSpy.mockReset();

    expect(genshinSave.initialSave.value).toStrictEqual(EMPTY_GENSHIN_SAVE);
    expect(getItem(previousKey)).toBe(journalJson);
  });

  const leaveDuringSave = async (latest: GenshinSave, finish: typeof saveResult) => {
    const sent = Promise.withResolvers<void>();
    const reply = Promise.withResolvers<void>();
    trpcMsw.genshin.startGenshin.mutation(() => startResult());
    trpcMsw.genshin.saveGenshin.mutation(async () => {
      sent.resolve();
      await reply.promise;
      return finish();
    });
    const page = await mountGenshinSave();
    await until(page.isSaveLoaded).toBe(true);
    await flushPromises();
    page.onWorldSave(journalSave);
    const saving = page.onWorldGrant();
    await sent.promise;
    page.onWorldSave(latest);
    wrapper?.unmount();
    wrapper = undefined;
    const key = LocalStorageKey.GenshinPending(userId, sessionId);
    const onLeave = localStorage.getItem(key);
    reply.resolve();
    await saving;
    return { afterReply: localStorage.getItem(key), onLeave };
  };

  test.each([
    ["another change", { ...journalSave, adventureExp: 2 }],
    ["an undo to the last acknowledged save", EMPTY_GENSHIN_SAVE],
  ] as const)("leaving during a save journals %s before the first save answers", async (_change, latest) => {
    expect.hasAssertions();

    const { afterReply, onLeave } = await leaveDuringSave(latest, saveResult);

    expect(onLeave).toBe(JSON.stringify(latest));
    expect(afterReply).toBeNull();
  });

  test("an invalid change cannot replace the last recoverable save on exit or after a failed upload", async () => {
    expect.hasAssertions();

    const failUpload = vi.fn<typeof saveResult>(() => {
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
    });
    const { afterReply, onLeave } = await leaveDuringSave({ ...journalSave, adventureExp: -1 }, failUpload);

    expect(failUpload).toHaveBeenCalledExactlyOnceWith();
    expect(onLeave).toBe(JSON.stringify(journalSave));
    expect(afterReply).toBe(JSON.stringify(journalSave));
  });

  // The lease order is the server's, not the session ids': a page whose failed start was retried takes the lease from a
  // Page that opened after it, so the session holding the lease can be the older of the two or the newer
  test.each([
    ["an older session", (olderSessionId: string) => olderSessionId],
    ["a newer session", (_olderSessionId: string, newerSessionId: string) => newerSessionId],
  ])("saving leaves the journal of %s alone", async (_title, getOtherSessionId) => {
    expect.hasAssertions();

    const olderSessionId = v7();
    const pageSessionId = v7();
    const newerSessionId = v7();
    const otherKey = LocalStorageKey.GenshinPending(userId, getOtherSessionId(olderSessionId, newerSessionId));
    const otherJournal = JSON.stringify({ ...journalSave, adventureExp: 2 });
    const journalsAtSend: (null | string)[] = [];
    trpcMsw.genshin.startGenshin.mutation(() => startResult({ sessionId: pageSessionId }));
    trpcMsw.genshin.saveGenshin.mutation(() => {
      journalsAtSend.push(localStorage.getItem(LocalStorageKey.GenshinPending(userId, pageSessionId)));
      return saveResult();
    });
    const page = await mountGenshinSave();
    await until(page.isSaveLoaded).toBe(true);
    await flushPromises();
    localStorage.setItem(otherKey, otherJournal);
    page.onWorldSave(journalSave);
    await page.onWorldGrant();

    expect(journalsAtSend).toStrictEqual([JSON.stringify(journalSave)]);
    expect(localStorage.getItem(LocalStorageKey.GenshinPending(userId, pageSessionId))).toBeNull();
    expect(localStorage.getItem(otherKey)).toBe(otherJournal);
  });

  // A journal written while the start is in flight can be of a session that took the lease after it
  test("a start discards the journals held before it was sent and keeps one written since", async () => {
    expect.hasAssertions();

    const discardedKey = LocalStorageKey.GenshinPending(userId, v7());
    const keptKey = LocalStorageKey.GenshinPending(userId, v7());
    const journalJson = JSON.stringify(journalSave);
    localStorage.setItem(discardedKey, journalJson);
    trpcMsw.genshin.startGenshin.mutation(() => {
      localStorage.setItem(keptKey, journalJson);
      return startResult({ isNew: false, previousSessionId: v7() });
    });
    const page = await mountGenshinSave();
    await until(page.isSaveLoaded).toBe(true);

    expect(page.initialSave.value).toStrictEqual(EMPTY_GENSHIN_SAVE);
    expect(localStorage.getItem(discardedKey)).toBeNull();
    expect(localStorage.getItem(keptKey)).toBe(journalJson);
  });

  // A save is journaled before it is sent, so a page that dies mid-send leaves the save the account may already hold
  test("journals a save before it is sent", async () => {
    expect.hasAssertions();

    const journalsAtSend: (null | string)[] = [];
    trpcMsw.genshin.startGenshin.mutation(() => startResult());
    trpcMsw.genshin.saveGenshin.mutation(() => {
      journalsAtSend.push(localStorage.getItem(LocalStorageKey.GenshinPending(userId, sessionId)));
      return saveResult();
    });
    const genshinSave = await mountGenshinSave();
    await until(genshinSave.isSaveLoaded).toBe(true);
    // The load's own save settles after its last microtask, so the page is left to settle before the next save is made
    await flushPromises();
    genshinSave.onWorldSave(journalSave);
    await genshinSave.onWorldGrant();

    expect(journalsAtSend).toStrictEqual([JSON.stringify(journalSave)]);
  });
});
