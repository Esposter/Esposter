// @vitest-environment nuxt
import type { VueWrapper } from "@vue/test-utils";

import { useReadData } from "#src/composables/useReadData";
import { useSession } from "#src/services/auth/authClient.test";
import { useAlertStore } from "#src/store/alert";
import { noop } from "@esposter/shared";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { TRPCClientError } from "@trpc/client";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

describe(useReadData, () => {
  const message = "";
  const userId = v7();
  const session = ref<{ user: { id: string } } | null>(null);
  let wrapper: undefined | VueWrapper;

  const createTrpcClientError = (code: string) =>
    TRPCClientError.from<never>({ error: { code: -32_603, data: { code }, message } });

  // A guest at mount, so the signed-in reader is not called until the session appears
  const mountReadData = async (authedReader: (accountUserId: string) => void, unauthedReader: () => void = noop) => {
    wrapper = await mountSuspended(
      defineComponent({
        async setup() {
          await useReadData(unauthedReader, authedReader);
          return () => h("div");
        },
      }),
    );
    await flushPromises();
  };

  beforeEach(() => {
    useSession.mockReturnValue({ data: session });
  });

  afterEach(() => {
    wrapper?.unmount();
    wrapper = undefined;
    session.value = null;
  });

  test("alerts a signed-in read that fails once the session appears", async () => {
    expect.hasAssertions();

    const alertStore = useAlertStore();
    const { alerts } = storeToRefs(alertStore);
    await mountReadData(() => {
      throw createTrpcClientError("INTERNAL_SERVER_ERROR");
    });
    session.value = { user: { id: userId } };
    await flushPromises();

    expect(alerts.value).toHaveLength(1);
  });

  // The error link alerts a code it answers itself, so a read failing with one must not stack a second toast here
  test("leaves a code the error link answers to the link", async () => {
    expect.hasAssertions();

    const alertStore = useAlertStore();
    const { alerts } = storeToRefs(alertStore);
    await mountReadData(() => {
      throw createTrpcClientError("BAD_REQUEST");
    });
    session.value = { user: { id: userId } };
    await flushPromises();

    expect(alerts.value).toHaveLength(0);
  });

  test("a signed-out reader reads local data once mounted", async () => {
    expect.hasAssertions();

    const authedReader = vi.fn<(accountUserId: string) => void>();
    const unauthedReader = vi.fn<() => void>();
    await mountReadData(authedReader, unauthedReader);

    expect(unauthedReader).toHaveBeenCalledExactlyOnceWith();
    expect(authedReader).not.toHaveBeenCalled();
  });

  test("a signed-in reader reads from the session without waiting for mount", async () => {
    expect.hasAssertions();

    session.value = { user: { id: userId } };
    const authedReader = vi.fn<(accountUserId: string) => void>();
    const unauthedReader = vi.fn<() => void>();
    let authedReadCountAtSetup = 0;
    wrapper = await mountSuspended(
      defineComponent({
        async setup() {
          await useReadData(unauthedReader, authedReader);
          authedReadCountAtSetup = authedReader.mock.calls.length;
          return () => h("div");
        },
      }),
    );
    await flushPromises();

    expect(authedReadCountAtSetup).toBe(1);
    expect(authedReader).toHaveBeenCalledExactlyOnceWith(userId);
    expect(unauthedReader).not.toHaveBeenCalled();
  });

  test("the session watch stops with its owner", async () => {
    expect.hasAssertions();

    const authedReader = vi.fn<(accountUserId: string) => void>();
    await mountReadData(authedReader);
    wrapper?.unmount();
    wrapper = undefined;
    session.value = { user: { id: userId } };
    await flushPromises();

    expect(authedReader).not.toHaveBeenCalled();
  });

  // A guest read runs onMounted, where no component is left to hand a failure to, so it is alerted there as well
  test("a failed read is alerted and not thrown", async () => {
    expect.hasAssertions();

    const alertStore = useAlertStore();
    const { alerts } = storeToRefs(alertStore);
    await mountReadData(noop, () => {
      throw createTrpcClientError("INTERNAL_SERVER_ERROR");
    });

    expect(alerts.value).toHaveLength(1);
  });
});
