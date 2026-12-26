// @vitest-environment nuxt
import type { StartGenshinResult } from "#server/services/genshin/startGenshin";
import type { VueWrapper } from "@vue/test-utils";
import type { GenshinSave } from "genshin-world/save";

import { useGenshinSave } from "#src/composables/genshin/useGenshinSave";
import { useSession } from "#src/services/auth/useSession.test";
import { LocalStorageKey } from "#src/services/shared/LocalStorageKey";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { TRPCError } from "@trpc/server";
import { flushPromises } from "@vue/test-utils";
import { EMPTY_GENSHIN_SAVE } from "genshin-world/save";
import { v7 } from "uuid";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

// The autosave runs on the timer worker, which the test environment has no equivalent for, so its stand-in runs the
// Same intervals on window's timers
vi.mock(import("#src/services/shared/getWorkerTimers"), async () => ({
  getWorkerTimers: (await import("#src/services/shared/getWorkerTimersStandIn.test")).getWorkerTimersStandIn,
}));

describe(useGenshinSave, () => {
  const { trpcMsw } = setupMswTrpc();
  const userId = v7();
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
  // The page is mounted the way Genshin's page is, so its setup is held on the save and its lifecycle is the page's
  const mountGenshinSave = async () => {
    const { promise, resolve } = Promise.withResolvers<Awaited<ReturnType<typeof useGenshinSave>>>();
    wrapper = await mountSuspended(
      defineComponent({
        async setup() {
          resolve(await useGenshinSave());
          return () => h("div");
        },
      }),
    );
    return promise;
  };

  beforeEach(() => {
    // The client's session is still pending, as it is on a direct load, while the server's answer names the account
    useSession.mockImplementation((fetcher?: unknown) =>
      fetcher ? { data: ref({ user: { id: userId } }) } : ref({ data: null, isPending: true }),
    );
  });

  afterEach(() => {
    wrapper?.unmount();
    wrapper = undefined;
    localStorage.clear();
  });

  test("loads a signed-in page's account save while its own session is still pending", async () => {
    expect.hasAssertions();

    trpcMsw.genshin.startGenshin.mutation(() => startResult());
    const genshinSave = await mountGenshinSave();
    await until(genshinSave.isSaveLoaded).toBe(true);

    expect(genshinSave.initialSave.value).toStrictEqual(EMPTY_GENSHIN_SAVE);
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

  // Another window of the browser can write the journal while this page's start is in flight, and the journal it wrote
  // Is the one the start adopts
  test("adopts the journal as the browser holds it when the start answers, not as the page first read it", async () => {
    expect.hasAssertions();

    const previousSessionId = v7();
    trpcMsw.genshin.startGenshin.mutation(() => {
      localStorage.setItem(
        LocalStorageKey.GenshinPending(userId),
        JSON.stringify({ save: journalSave, sessionId: previousSessionId }),
      );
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

    const getItem = localStorage.getItem.bind(localStorage);
    const getItemSpy = vi.spyOn(localStorage, "getItem").mockImplementation((key) => {
      if (key === LocalStorageKey.GenshinPending(userId)) throw new DOMException("blocked");
      return getItem(key);
    });
    trpcMsw.genshin.startGenshin.mutation(() => startResult());
    const genshinSave = await mountGenshinSave();
    await until(genshinSave.isSaveLoaded).toBe(true);

    expect(genshinSave.initialSave.value).toStrictEqual(EMPTY_GENSHIN_SAVE);

    getItemSpy.mockRestore();
  });

  test("leaving during a save journals the newest change before the first save answers", async () => {
    expect.hasAssertions();

    const sent = Promise.withResolvers<void>();
    const reply = Promise.withResolvers<void>();
    trpcMsw.genshin.startGenshin.mutation(() => startResult());
    trpcMsw.genshin.saveGenshin.mutation(async () => {
      sent.resolve();
      await reply.promise;
      return saveResult();
    });
    const page = await mountGenshinSave();
    await until(page.isSaveLoaded).toBe(true);
    await flushPromises();
    page.onWorldSave(journalSave);
    const saving = page.onWorldGrant();
    await sent.promise;
    const latest = { ...journalSave, adventureExp: 2 };
    page.onWorldSave(latest);
    wrapper?.unmount();
    wrapper = undefined;
    const key = LocalStorageKey.GenshinPending(userId);
    const onLeave = localStorage.getItem(key);
    reply.resolve();
    await saving;

    expect(onLeave).toBe(JSON.stringify({ save: latest, sessionId }));
    expect(localStorage.getItem(key)).toBeNull();
  });

  test("an acknowledgement leaves a newer session's journal alone", async () => {
    expect.hasAssertions();

    const key = LocalStorageKey.GenshinPending(userId);
    const nextJournal = JSON.stringify({ save: journalSave, sessionId: v7() });
    trpcMsw.genshin.startGenshin.mutation(() => startResult());
    trpcMsw.genshin.saveGenshin.mutation(() => {
      localStorage.setItem(key, nextJournal);
      return saveResult();
    });
    const page = await mountGenshinSave();
    await until(page.isSaveLoaded).toBe(true);
    await flushPromises();
    page.onWorldSave(journalSave);
    await page.onWorldGrant();

    expect(localStorage.getItem(key)).toBe(nextJournal);
  });

  // A replaced page that never heard so can write its journal after this page's start. When this page's start was
  // Retried past that page's own, the replaced page's session is the newer of the two
  test.each([
    ["an older session", (olderSessionId: string) => olderSessionId],
    ["the newer session its start replaced", (_olderSessionId: string, previousSessionId: string) => previousSessionId],
  ])("the lease holder's journal replaces one written late by %s", async (_title, getReplacedSessionId) => {
    expect.hasAssertions();

    const key = LocalStorageKey.GenshinPending(userId);
    const olderSessionId = v7();
    const leaseSessionId = v7();
    const previousSessionId = v7();
    const replacedSessionId = getReplacedSessionId(olderSessionId, previousSessionId);
    const journalsAtSend: (null | string)[] = [];
    trpcMsw.genshin.startGenshin.mutation(() => startResult({ previousSessionId, sessionId: leaseSessionId }));
    trpcMsw.genshin.saveGenshin.mutation(() => {
      journalsAtSend.push(localStorage.getItem(key));
      return saveResult();
    });
    const page = await mountGenshinSave();
    await until(page.isSaveLoaded).toBe(true);
    await flushPromises();
    localStorage.setItem(key, JSON.stringify({ save: EMPTY_GENSHIN_SAVE, sessionId: replacedSessionId }));
    page.onWorldSave(journalSave);
    await page.onWorldGrant();

    expect(journalsAtSend).toStrictEqual([JSON.stringify({ save: journalSave, sessionId: leaseSessionId })]);
    expect(localStorage.getItem(key)).toBeNull();
  });

  // A save is journaled before it is sent, so a page that dies mid-send leaves the save the account may already hold
  test("journals a save before it is sent", async () => {
    expect.hasAssertions();

    const journalsAtSend: (null | string)[] = [];
    trpcMsw.genshin.startGenshin.mutation(() => startResult());
    trpcMsw.genshin.saveGenshin.mutation(() => {
      journalsAtSend.push(localStorage.getItem(LocalStorageKey.GenshinPending(userId)));
      return saveResult();
    });
    const genshinSave = await mountGenshinSave();
    await until(genshinSave.isSaveLoaded).toBe(true);
    // The load's own save settles after its last microtask, so the page is left to settle before the next save is made
    await flushPromises();
    genshinSave.onWorldSave(journalSave);
    await genshinSave.onWorldGrant();

    expect(journalsAtSend).toStrictEqual([JSON.stringify({ save: journalSave, sessionId })]);
  });
});
