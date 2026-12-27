// @vitest-environment nuxt
import { useSession } from "#src/services/auth/useSession.test";
import { createErrorAlert } from "#src/services/trpc/createErrorAlert";
import { useAlertStore } from "#src/store/alert";
import { TRPCClientError } from "@trpc/client";
import { flushPromises } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { z } from "zod";

vi.mock(import("#src/services/trpc/createErrorAlert"));

type AuthSave = (value: Counter, etag: string | undefined) => Promise<{ etag: string }>;

interface Counter {
  count: number;
  updatedAt: Date;
}

const createCounter = () => ({ count: 0, updatedAt: new Date() });

// A conflict is the server refusing a save sent under an etag the save no longer carries
const createConflictError = () =>
  TRPCClientError.from<never>({ error: { code: -32_009, data: { code: "CONFLICT" }, message: "conflict" } });

describe(useSave, () => {
  beforeEach(() => {
    useSession.mockReturnValue({ value: { data: { user: {} } } });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  test("a queued undo uses the first write's etag and keeps both snapshots stable", async () => {
    expect.hasAssertions();

    const state = ref(createCounter());
    const save = vi.fn<AuthSave>(() => Promise.resolve({ etag: "next" }));
    const { save: saveState } = useSave(state, { auth: { save } });
    state.value.count = 1;
    saveState();
    saveState();
    state.value.count = 0;
    saveState();
    state.value.count = 2;
    await flushPromises();

    expect(save.mock.calls.map(([value, etag]) => [value.count, etag])).toStrictEqual([
      [1, undefined],
      [0, "next"],
    ]);
  });

  test("a late save response cannot replace the etag of a newly loaded state", async () => {
    expect.hasAssertions();

    const state = ref(createCounter());
    const first = Promise.withResolvers<{ etag: string }>();
    const save = vi.fn<AuthSave>().mockReturnValueOnce(first.promise).mockResolvedValue({ etag: "next" });
    const { save: saveState, setState } = useSave(state, { auth: { save } });
    state.value.count = 1;
    saveState();
    await flushPromises();
    setState({ ...createCounter(), count: 5 }, "loaded");
    saveState();
    first.resolve({ etag: "old" });
    await flushPromises();
    state.value.count = 6;
    saveState();
    await flushPromises();

    expect(save.mock.calls.map(([value, etag]) => [value.count, etag])).toStrictEqual([
      [1, undefined],
      [6, "loaded"],
    ]);
  });

  test("an account save that failed can be retried without another edit", async () => {
    expect.hasAssertions();

    const state = ref(createCounter());
    const save = vi.fn<AuthSave>().mockRejectedValueOnce(new Error("network")).mockResolvedValue({ etag: "next" });
    const { save: saveState } = useSave(state, { auth: { save } });
    state.value.count = 1;
    saveState();
    await flushPromises();
    saveState();
    await flushPromises();
    saveState();
    await flushPromises();

    expect(save).toHaveBeenCalledTimes(2);
  });

  test("an unavailable browser store alerts the user and leaves the save due", () => {
    expect.hasAssertions();

    useSession.mockReturnValue({ value: { data: null } });
    const alertStore = useAlertStore();
    const alert = vi.spyOn(alertStore, "createAlert");
    const state = ref(createCounter());
    const key = "counter";
    const schema = z.object({ count: z.number(), updatedAt: z.date() });
    const { save } = useSave(state, { unauth: { key, schema } });
    const write = vi.spyOn(localStorage, "setItem").mockImplementationOnce(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
    state.value.count = 1;
    save();
    save();
    save();

    expect(alert).toHaveBeenCalledOnce();
    expect(write).toHaveBeenCalledTimes(2);
    expect(localStorage.getItem(key)).toBe(JSON.stringify(state.value));
    localStorage.removeItem(key);
  });

  // Each save must carry the etag the previous one answered, or the server cannot tell it is the same writer
  test("sends each save under the etag the previous save answered", async () => {
    expect.hasAssertions();

    const state = ref(createCounter());
    const save = vi
      .fn<(value: Counter, etag: string | undefined) => Promise<{ etag: string }>>()
      .mockResolvedValueOnce({ etag: "first" })
      .mockResolvedValueOnce({ etag: "second" });
    const { save: saveState } = useSave(state, { auth: { save } });
    state.value.count = 1;
    saveState();
    await flushPromises();
    state.value.count = 2;
    saveState();
    await flushPromises();

    expect(save.mock.calls.map(([, etag]) => etag)).toStrictEqual([undefined, "first"]);
  });

  // A state loaded from the server arrives with the etag it was read under, so the first save is not sent blind
  test("sends the first save under the etag the loaded state was read under", async () => {
    expect.hasAssertions();

    const state = ref(createCounter());
    const save = vi.fn<AuthSave>(() => Promise.resolve({ etag: "next" }));
    const { save: saveState, setState } = useSave(state, { auth: { save } });
    const loaded = { ...createCounter(), count: 5 };
    setState(loaded, "read");
    state.value.count = 6;
    saveState();
    await flushPromises();

    expect(save).toHaveBeenCalledExactlyOnceWith({ ...loaded, count: 6 }, "read");
  });

  test("reloads the page when the save is refused as a conflict", async () => {
    expect.hasAssertions();

    const reload = vi.fn<() => void>();
    vi.stubGlobal("location", { reload });
    const state = ref(createCounter());
    const save = vi.fn<AuthSave>(() => Promise.reject(createConflictError()));
    const { save: saveState } = useSave(state, { auth: { save } });
    state.value.count = 1;
    saveState();
    await flushPromises();

    expect(reload).toHaveBeenCalledExactlyOnceWith();
  });

  // A save that fails for any other reason is not a conflict, so the user is told rather than left with a silent loss
  test("alerts the user and does not reload when the save fails for any other reason", async () => {
    expect.hasAssertions();

    const reload = vi.fn<() => void>();
    vi.stubGlobal("location", { reload });
    const state = ref(createCounter());
    const error = new Error("network");
    const save = vi.fn<AuthSave>(() => Promise.reject(error));
    const { save: saveState } = useSave(state, { auth: { save } });
    state.value.count = 1;
    saveState();
    await flushPromises();

    expect(createErrorAlert).toHaveBeenCalledExactlyOnceWith(error);
    expect(reload).not.toHaveBeenCalled();
  });
});
