// @vitest-environment nuxt
import type { VueWrapper } from "@vue/test-utils";
import type { Promisable } from "type-fest";

import { goOffline } from "#src/composables/shared/goOffline.test";
import { goOnline } from "#src/composables/shared/goOnline.test";
import { getOnlineSubscribableContext } from "#src/services/shared/getOnlineSubscribableContext";
import { noop } from "@esposter/shared";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { flushPromises } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

type SubscribeCallback = (value: string) => Promisable<(() => Promisable<void>) | undefined>;

describe(useOnlineSubscribable, () => {
  let wrapper: VueWrapper;
  let source: Ref<string>;
  let callback: ReturnType<typeof vi.fn<SubscribeCallback>>;
  let cleanup: ReturnType<typeof vi.fn<() => void>>;
  const mountSubscribable = async () => {
    wrapper = await mountSuspended(
      defineComponent({
        render: () => h("div"),
        setup: () => {
          useOnlineSubscribable(source, callback);
        },
      }),
    );
  };

  beforeEach(() => {
    source = ref("");
    cleanup = vi.fn<() => void>();
    callback = vi.fn<SubscribeCallback>();
    goOnline();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("calls callback when online", async () => {
    expect.hasAssertions();

    await mountSubscribable();
    await flushPromises();

    expect(callback).toHaveBeenCalledExactlyOnceWith("");
  });

  test("does not call callback when offline", async () => {
    expect.hasAssertions();

    goOffline();
    await mountSubscribable();
    await flushPromises();

    expect(callback).not.toHaveBeenCalled();
  });

  test("re-calls callback when source changes while online", async () => {
    expect.hasAssertions();

    await mountSubscribable();
    await flushPromises();
    source.value = " ";
    await flushPromises();

    expect(callback).toHaveBeenCalledTimes(2);
    expect(callback).toHaveBeenLastCalledWith(" ");
  });

  test("calls cleanup when going offline", async () => {
    expect.hasAssertions();

    callback = vi.fn<SubscribeCallback>(() => cleanup);
    await mountSubscribable();
    await flushPromises();
    goOffline();
    await flushPromises();

    expect(cleanup).toHaveBeenCalledExactlyOnceWith();
  });

  test("re-establishes callback when coming back online", async () => {
    expect.hasAssertions();

    await mountSubscribable();
    await flushPromises();
    goOffline();
    await flushPromises();
    goOnline();
    await flushPromises();

    expect(callback).toHaveBeenCalledTimes(2);
  });

  // The call page establishes its subscriptions after an await, where no scope is active: the online listeners belong
  // To the scope it hands over, so stopping that scope removes them
  test("a subscription handed a scope removes its listeners when that scope stops", () => {
    expect.hasAssertions();

    const removeEventListener = vi.spyOn(window, "removeEventListener");
    const scope = effectScope();
    useOnlineSubscribable(source, callback, { isMounted: ref(true), scope });
    scope.stop();

    expect(removeEventListener.mock.calls.map(([type]) => type)).toStrictEqual(["offline", "online"]);
  });

  // The flag is what the owner's mount hook sets, so a subscription established while it is still false has nothing
  // To start from until the owner mounts
  test("a subscription waits for its owner to mount", async () => {
    expect.hasAssertions();

    const isMounted = ref(false);
    const scope = effectScope();
    useOnlineSubscribable(source, callback, { isMounted, scope });
    await flushPromises();

    expect(callback).not.toHaveBeenCalled();

    isMounted.value = true;
    await flushPromises();

    expect(callback).toHaveBeenCalledExactlyOnceWith("");

    scope.stop();
  });

  test("a subscription established after its owner mounted starts at once", async () => {
    expect.hasAssertions();

    const scope = effectScope();
    useOnlineSubscribable(source, callback, { isMounted: ref(true), scope });
    await flushPromises();

    expect(callback).toHaveBeenCalledExactlyOnceWith("");

    scope.stop();
  });

  test("calls cleanup on unmount", async () => {
    expect.hasAssertions();

    callback = vi.fn<SubscribeCallback>(() => cleanup);
    await mountSubscribable();
    await flushPromises();
    wrapper.unmount();

    expect(cleanup).toHaveBeenCalledExactlyOnceWith();
  });

  test("calls cleanup from async callback on unmount", async () => {
    expect.hasAssertions();

    callback = vi.fn<SubscribeCallback>(() => Promise.resolve(cleanup));
    await mountSubscribable();
    await flushPromises();
    wrapper.unmount();

    expect(cleanup).toHaveBeenCalledExactlyOnceWith();
  });

  test("awaits async cleanup before re-calling callback on source change", async () => {
    expect.hasAssertions();

    const { promise, resolve: resolveCleanup }: PromiseWithResolvers<void> = Promise.withResolvers();
    const asyncCleanup = vi.fn<() => Promise<void>>(() => promise);
    callback = vi.fn<SubscribeCallback>(() => asyncCleanup);
    await mountSubscribable();
    await flushPromises();

    source.value = " ";
    await flushPromises();

    expect(asyncCleanup).toHaveBeenCalledExactlyOnceWith();
    expect(callback).toHaveBeenCalledExactlyOnceWith("");

    resolveCleanup();
    await flushPromises();

    expect(callback).toHaveBeenCalledTimes(2);
    expect(callback).toHaveBeenLastCalledWith(" ");
  });

  // A subscription that could not be established is one failure, not the end of the feature — the room the user
  // Switches to next must still subscribe
  test("subscribes again on a later source change after a callback rejects", async () => {
    expect.hasAssertions();

    vi.spyOn(console, "error").mockImplementation(noop);
    callback = vi.fn<SubscribeCallback>();
    callback.mockRejectedValueOnce(new Error(" "));
    await mountSubscribable();
    await flushPromises();
    source.value = " ";
    await flushPromises();

    expect(callback).toHaveBeenCalledTimes(2);
    expect(callback).toHaveBeenLastCalledWith(" ");
  });

  test("calls callback when called after an async operation with pre-captured context", async () => {
    expect.hasAssertions();

    wrapper = await mountSuspended(
      defineComponent({
        render: () => h("div"),
        setup: async () => {
          const context = getOnlineSubscribableContext();
          await Promise.resolve();
          useOnlineSubscribable(source, callback, context);
        },
      }),
    );
    await flushPromises();

    expect(callback).toHaveBeenCalledExactlyOnceWith("");
  });

  test("a subscription established after an await is torn down with its owner", async () => {
    expect.hasAssertions();

    callback = vi.fn<SubscribeCallback>(() => cleanup);
    wrapper = await mountSuspended(
      defineComponent({
        render: () => h("div"),
        setup: async () => {
          const context = getOnlineSubscribableContext();
          await Promise.resolve();
          useOnlineSubscribable(source, callback, context);
        },
      }),
    );
    await flushPromises();
    wrapper.unmount();

    expect(cleanup).toHaveBeenCalledExactlyOnceWith();
  });
});
