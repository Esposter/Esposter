import type { TRPCRouter } from "#server/trpc/routers/index";
import type { TRPCLink } from "@trpc/client";

import { authClient } from "#src/services/auth/authClient";
import { ALERTED_ERROR_CODES } from "#src/services/trpc/constants";
import { useAlertStore } from "#src/store/alert";
import { getResultAsync, getSynchronizedFunction, RoutePath } from "@esposter/shared";
import { observable } from "@trpc/server/observable";

export const errorLink: TRPCLink<TRPCRouter> =
  () =>
  ({ next, op }) =>
    observable((observer) => {
      const unsubscribe = next(op).subscribe({
        complete: () => {
          observer.complete();
        },
        error: getSynchronizedFunction(async (error) => {
          observer.error(error);
          if (!error.data) return;

          const alertStore = useAlertStore();
          const { createAlert } = alertStore;

          if (ALERTED_ERROR_CODES.has(error.data.code)) createAlert(error.message, "error");
          else if (["FORBIDDEN", "UNAUTHORIZED"].includes(error.data.code)) {
            // Both codes also refuse a signed-in caller, so only a caller with no server session is sent to login
            const isSignedOut =
              !op.context.isBackground &&
              (await getResultAsync(() => authClient.getSession())
                .orTee(console.error)
                .match(
                  ({ data, error: sessionError }) => !data && !sessionError,
                  () => false,
                ));
            if (isSignedOut) await navigateTo(RoutePath.Login);
            else if (error.data.code === "UNAUTHORIZED") createAlert(error.message, "error");
          }
        }),
        next: (value) => {
          observer.next(value);
        },
      });
      return unsubscribe;
    });
