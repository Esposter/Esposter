// @vitest-environment happy-dom
import type { TRPCRouter } from "#server/trpc/routers/index";
import type { Operation } from "@trpc/client";

import { errorLink } from "#src/services/trpc/errorLink";
import { useAlertStore } from "#src/store/alert";
import { RoutePath, waitForSynchronizedFunctions } from "@esposter/shared";
import { TRPCClientError } from "@trpc/client";
import { observable } from "@trpc/server/observable";
import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, test, vi } from "vitest";

const { navigateTo } = vi.hoisted(() => ({
  navigateTo: vi.fn<(...args: Parameters<typeof import("#app/composables/router").navigateTo>) => void>(),
}));

// The auto-imported `navigateTo` would really navigate — mock the module the auto-import points at rather than
// The global, which the resolved import never reads. The alert store is the real one, as in useMutation's suite
vi.mock(import("#app/composables/router"), async (importOriginal) => ({ ...(await importOriginal()), navigateTo }));

describe(errorLink, () => {
  const message = "";
  const unauthorizedCode = "UNAUTHORIZED";

  const createTrpcClientError = (code: string) =>
    TRPCClientError.from<TRPCRouter>({ error: { code: -1, data: { code }, message } });

  // Drives one rejection through the link exactly as the client does — the caller's own handler sees the error
  // Through the returned promise, which is where the double-alert question is asked
  const rejectThrough = async (code: string, isBackground = false) => {
    const error = createTrpcClientError(code);
    const link = errorLink({ op: { context: {} } });
    const operation: Operation = {
      context: { isBackground },
      id: 0,
      input: undefined,
      path: "",
      signal: null,
      type: "query",
    };
    await new Promise<void>((resolve) => {
      link({
        next: () =>
          observable((observer) => {
            observer.error(error);
          }),
        op: operation,
      }).subscribe({
        error: () => {
          resolve();
        },
      });
    });
    // The link's error callback is wrapped in `getSynchronizedFunction`, so its own registry is the completion
    // Signal — the rejection reaches the subscriber before the callback has finished deciding what to do with it
    await waitForSynchronizedFunctions();
  };

  beforeEach(() => {
    setActivePinia(createPinia());
    navigateTo.mockClear();
  });

  test("alerts a background rejection it owns, because no caller alerts a code the link claims", async () => {
    expect.hasAssertions();

    // Declining every background op while `checkIsAnsweredByErrorLink` still reports the code as the link's own
    // Leaves an attachment read the rate limiter rejects rolling the optimistic bubble back out of the room with
    // No toast from either side
    const alertStore = useAlertStore();
    const { alerts } = storeToRefs(alertStore);
    await rejectThrough("TOO_MANY_REQUESTS", true);

    expect(alerts.value).toHaveLength(1);
  });

  test("never moves a background rejection, so the hourly sweep cannot bounce the user to login", async () => {
    expect.hasAssertions();

    const alertStore = useAlertStore();
    const { alerts } = storeToRefs(alertStore);
    await rejectThrough(unauthorizedCode, true);

    expect(navigateTo).not.toHaveBeenCalled();
    expect(alerts.value).toHaveLength(1);
  });

  // A procedure refuses a caller on its own terms, such as a survey respondent's bad link token, and signing in would
  // Not change the answer, so the caller is alerted rather than sent to login
  test("alerts a FORBIDDEN rejection without sending the caller to login", async () => {
    expect.hasAssertions();

    const alertStore = useAlertStore();
    const { alerts } = storeToRefs(alertStore);
    await rejectThrough("FORBIDDEN");

    expect(navigateTo).not.toHaveBeenCalled();
    expect(alerts.value).toHaveLength(1);
  });

  test("sends a caller with no session to login, without an alert", async () => {
    expect.hasAssertions();

    const alertStore = useAlertStore();
    const { alerts } = storeToRefs(alertStore);
    await rejectThrough(unauthorizedCode);

    expect(navigateTo).toHaveBeenCalledExactlyOnceWith(RoutePath.Login);
    expect(alerts.value).toHaveLength(0);
  });
});
